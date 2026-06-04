import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsNumber,
  IsInt,
  IsOptional,
  Min,
  Max,
} from 'class-validator';

export class CreateQuestDto {
  @ApiProperty({
    description: 'Título de la misión',
    example: 'Encuentra la estatua',
  })
  @IsString()
  @IsNotEmpty()
  title!: string;

  @ApiProperty({
    description: 'Descripción de la misión',
    example: 'Busca la estatua en la plaza central',
  })
  @IsString()
  @IsNotEmpty()
  description!: string;

  @ApiProperty({ description: 'Latitud del objetivo', example: 40.4168 })
  @IsNumber()
  @Min(-90)
  @Max(90)
  latitude!: number;

  @ApiProperty({ description: 'Longitud del objetivo', example: -3.7038 })
  @IsNumber()
  @Min(-180)
  @Max(180)
  longitude!: number;

  @ApiProperty({
    description: 'Puntos otorgados por completar la misión',
    example: 100,
    required: false,
  })
  @IsOptional()
  @IsInt()
  points?: number;
}
