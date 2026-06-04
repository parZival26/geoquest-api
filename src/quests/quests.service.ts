import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateQuestDto } from './dto/create-quest.dto';
import { VerifyQuestDto } from './dto/verify-quest.dto';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class QuestsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createQuestDto: CreateQuestDto) {
    return await this.prisma.quest.create({
      data: createQuestDto,
    });
  }

  async findAll() {
    return await this.prisma.quest.findMany();
  }

  async verifyQuest(
    questId: string,
    userId: string,
    verifyQuestDto: VerifyQuestDto,
  ) {
    // 1. Verificar que la misión y usuario existe
    const [quest, user] = await Promise.all([
      this.prisma.quest.findUnique({ where: { id: questId } }),
      this.prisma.user.findUnique({ where: { id: userId } }),
    ]);

    if (!quest) {
      throw new NotFoundException('Quest not found');
    }

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // 2. Verificar que el usuario no haya completado ya esta misión
    const existingCompletion = await this.prisma.userQuest.findFirst({
      where: {
        userId,
        questString: questId,
      },
    });

    if (existingCompletion) {
      throw new BadRequestException('Quest already completed by this user');
    }

    // 3. Verificar que el QR hash es correcto
    if (verifyQuestDto.qrHash !== quest.qrHash) {
      throw new BadRequestException('Invalid QR code');
    }

    // 4. Validar timestamp GPS (permitir un margen de error de 1.5 minutos)
    const now = Date.now();
    const gpsTime = verifyQuestDto.gpsTimestamp;
    if (Math.abs(now - gpsTime) > 90 * 1000) {
      throw new BadRequestException(
        'GPS timestamp is too old or too far in the future',
      );
    }

    // 5. Validar distancia (permitir un margen de error de 50 metros)
    const distance = this.getDistance(
      verifyQuestDto.latitude,
      verifyQuestDto.longitude,
      quest.latitude,
      quest.longitude,
    );

    if (distance > 0.05) {
      throw new BadRequestException(
        `User is too far from the quest location (distance: ${distance.toFixed(
          3,
        )} km)`,
      );
    }

    // 6. Registrar la misión como completada para el usuario y sumar puntos
    await this.prisma.$transaction([
      this.prisma.userQuest.create({
        data: {
          userId,
          questString: questId,
          subLat: verifyQuestDto.latitude,
          subLng: verifyQuestDto.longitude,
          deviceTime: new Date(gpsTime),
        },
      }),
      this.prisma.user.update({
        where: { id: userId },
        data: { points: { increment: quest.points } },
      }),
    ]);
  }

  private getDistance(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number,
  ): number {
    const R = 6371;
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * (Math.PI / 180)) *
        Math.cos(lat2 * (Math.PI / 180)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }
}
