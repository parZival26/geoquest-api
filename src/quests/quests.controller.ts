import { Controller, Get, Post, Body, UseGuards, Param } from '@nestjs/common';
import { QuestsService } from './quests.service';
import { CreateQuestDto } from './dto/create-quest.dto';
import { ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth/jwt-auth.guard';
import { VerifyQuestDto } from './dto/verify-quest.dto';
import { getUser } from 'src/auth/decorators/user.decorator';

@Controller('quests')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard)
export class QuestsController {
  constructor(private readonly questsService: QuestsService) {}

  @Post()
  create(@Body() createQuestDto: CreateQuestDto) {
    return this.questsService.create(createQuestDto);
  }

  @Get()
  findAll() {
    return this.questsService.findAll();
  }

  @Post(':id/verify')
  verifyQuest(
    @Param('id') questId: string,
    @Body() verifyQuestDto: VerifyQuestDto,
    @getUser('userId') userId: string,
  ) {
    return this.questsService.verifyQuest(questId, userId, verifyQuestDto);
  }
}
