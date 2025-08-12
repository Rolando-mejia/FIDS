import { IsEmail, IsNotEmpty, MinLength, IsOptional, IsArray, IsNumber } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateUserDto {
  @ApiProperty({ example: 'user@fids.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'password123', minLength: 6 })
  @IsNotEmpty()
  @MinLength(6)
  password: string;

  @ApiProperty({ example: [1, 2], required: false })
  @IsOptional()
  @IsArray()
  roleIds?: number[];

  @ApiProperty({ example: 1, required: false })
  @IsOptional()
  @IsNumber()
  airportId?: number;
}

export class UpdateUserDto {
  @ApiProperty({ example: 'user@fids.com', required: false })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiProperty({ example: 'newpassword123', required: false })
  @IsOptional()
  @MinLength(6)
  password?: string;

  @ApiProperty({ example: [1, 2], required: false })
  @IsOptional()
  @IsArray()
  roleIds?: number[];

  @ApiProperty({ example: 1, required: false })
  @IsOptional()
  @IsNumber()
  airportId?: number;
}
