import 'reflect-metadata';
import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';

// Cargar variables de entorno
dotenv.config();

export const AppDataSource = new DataSource({
  type: 'mysql',
  host: process.env.DATABASE_HOST ?? 'localhost',
  port: parseInt(process.env.DATABASE_PORT) ?? 3306,
  username: process.env.DATABASE_USER ?? '',
  password: process.env.DATABASE_PASSWORD ?? '',
  database: process.env.DATABASE_NAME ?? '',
  synchronize: false,
  logging: process.env.NODE_ENV === 'development',
  entities: [
    'src/**/*.entity.ts',
    'dist/**/*.entity.js',
  ],
  migrations: ['migrations/*.ts'],
  migrationsTableName: 'migrations_history',
});
