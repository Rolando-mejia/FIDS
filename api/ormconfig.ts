import { DataSource } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import * as dotenv from 'dotenv';

dotenv.config();

const configService = new ConfigService();

export const dataSource = new DataSource({
  type: 'mysql',
  host: configService.get('DATABASE_HOST', 'localhost'),
  port: configService.get('DATABASE_PORT', 3306),
  username: configService.get('DATABASE_USER', 'root'),
  password: configService.get('DATABASE_PASSWORD', 'root'),
  database: configService.get('DATABASE_NAME', 'fids'),
  entities: [__dirname + '/dist/**/*.entity.js', __dirname + '/src/**/*.entity.ts'],
  migrations: [__dirname + '/migrations/*.js', __dirname + '/migrations/*.ts'],
  synchronize: false,
  logging: configService.get('NODE_ENV') === 'development',
  migrationsRun: false,
  migrationsTableName: 'migrations_history',
});

export default dataSource;
