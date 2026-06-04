import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsString } from 'class-validator';

export class VerifyQuestDto {
  @ApiProperty({ example: 40.4168 })
  @IsNumber()
  latitude!: number;

  @ApiProperty({ example: -3.7038 })
  @IsNumber()
  longitude!: number;

  @ApiProperty({ example: 1710000000 })
  @IsNumber()
  gpsTimestamp!: number;

  @ApiProperty({ example: 'abc123def456' })
  @IsString()
  qrHash!: string;
}
