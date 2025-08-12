import { IsString, IsNotEmpty, IsOptional, IsBoolean, IsNumber, IsEnum, IsArray, IsDateString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { FlightStatus } from '../../common/enums';

export class CreateFlightDto {
  @ApiProperty({ example: 'AA123' })
  @IsString()
  @IsNotEmpty()
  flightNumber: string;

  @ApiProperty({ example: 1 })
  @IsNumber()
  airlineId: number;

  @ApiProperty({ example: 1 })
  @IsNumber()
  originAirportId: number;

  @ApiProperty({ example: 2 })
  @IsNumber()
  destinationAirportId: number;

  @ApiProperty({ example: '2024-01-15T10:30:00Z' })
  @IsDateString()
  scheduledTime: string;

  @ApiPropertyOptional({ example: '2024-01-15T10:35:00Z' })
  @IsOptional()
  @IsDateString()
  estimatedTime?: string;

  @ApiPropertyOptional({ example: 'A12' })
  @IsOptional()
  @IsString()
  gate?: string;

  @ApiPropertyOptional({ example: 'B5' })
  @IsOptional()
  @IsString()
  belt?: string;

  @ApiPropertyOptional({ example: '1' })
  @IsOptional()
  @IsString()
  terminal?: string;

  @ApiPropertyOptional({ enum: FlightStatus, example: FlightStatus.SCHEDULED })
  @IsOptional()
  @IsEnum(FlightStatus)
  status?: FlightStatus;

  @ApiProperty({ example: 1 })
  @IsNumber()
  airportId: number;

  @ApiProperty({ example: 'departure' })
  @IsString()
  type: string;
}

export class UpdateFlightDto {
  @ApiPropertyOptional({ example: 'AA123' })
  @IsOptional()
  @IsString()
  flightNumber?: string;

  @ApiPropertyOptional({ example: '2024-01-15T10:35:00Z' })
  @IsOptional()
  @IsDateString()
  estimatedTime?: string;

  @ApiPropertyOptional({ example: 'A12' })
  @IsOptional()
  @IsString()
  gate?: string;

  @ApiPropertyOptional({ example: 'B5' })
  @IsOptional()
  @IsString()
  belt?: string;

  @ApiPropertyOptional({ enum: FlightStatus, example: FlightStatus.DELAYED })
  @IsOptional()
  @IsEnum(FlightStatus)
  status?: FlightStatus;
}

export class FlightQueryDto {
  @ApiPropertyOptional({ example: 'arrivals' })
  @IsOptional()
  @IsString()
  mode?: string;

  @ApiPropertyOptional({ example: 'SAL' })
  @IsOptional()
  @IsString()
  airport?: string;

  @ApiPropertyOptional({ example: 'AA' })
  @IsOptional()
  @IsString()
  airline?: string;

  @ApiPropertyOptional({ enum: FlightStatus, example: FlightStatus.DELAYED })
  @IsOptional()
  @IsEnum(FlightStatus)
  status?: FlightStatus;

  @ApiPropertyOptional({ example: '2024-01-15T00:00:00Z' })
  @IsOptional()
  @IsDateString()
  from?: string;

  @ApiPropertyOptional({ example: '2024-01-15T23:59:59Z' })
  @IsOptional()
  @IsDateString()
  to?: string;
}
