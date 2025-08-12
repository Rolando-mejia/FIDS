import 'reflect-metadata';
import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';

// Cargar variables de entorno
dotenv.config();

export const AppDataSource = new DataSource({
  type: 'mysql',
  host: process.env.DATABASE_HOST || 'localhost',
  port: parseInt(process.env.DATABASE_PORT) || 3306,
  username: process.env.DATABASE_USER || 'root',
  password: process.env.DATABASE_PASSWORD || 'root',
  database: process.env.DATABASE_NAME || 'fids',
  synchronize: false,
  logging: process.env.NODE_ENV === 'development',
  entities: [
    'src/users/entities/*.entity.ts',
    'src/auth/entities/*.entity.ts',
    'src/airlines/entities/*.entity.ts',
    'src/airports/entities/*.entity.ts',
    'src/flights/entities/*.entity.ts',
    'src/screens/entities/*.entity.ts',
    'src/messages/entities/*.entity.ts',
    'src/translations/entities/*.entity.ts',
    'src/integrations/entities/*.entity.ts',
    'src/jobs/entities/*.entity.ts',
  ],
  migrations: ['migrations/*.ts'],
  migrationsTableName: 'migrations_history',
});
