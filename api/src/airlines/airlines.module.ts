import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Airline } from './airline.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Airline])],
  exports: [TypeOrmModule],
})
export class AirlinesModule {}
