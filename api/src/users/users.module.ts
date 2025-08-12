import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './user.entity';
import { Role } from './role.entity';
import { Permission } from './permission.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User, Role, Permission])],
  exports: [TypeOrmModule],
})
export class UsersModule {}
