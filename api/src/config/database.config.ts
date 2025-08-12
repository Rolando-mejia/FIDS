import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';

export const getDatabaseConfig = (configService: ConfigService): TypeOrmModuleOptions => ({
  type: 'mysql',
  host: configService.get('DATABASE_HOST', 'localhost'),
  port: configService.get<number>('DATABASE_PORT', 3306),
  username: configService.get('DATABASE_USER', 'root'),
  password: configService.get('DATABASE_PASSWORD', 'root'),
  database: configService.get('DATABASE_NAME', 'fids'),
  entities: [__dirname + '/../**/*.entity{.ts,.js}'],
  synchronize: configService.get('NODE_ENV') === 'development',
  logging: configService.get('NODE_ENV') === 'development',
  migrations: [__dirname + '/../../migrations/*{.ts,.js}'],
  migrationsRun: false,
});
