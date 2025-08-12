import * as dotenv from 'dotenv';
import { DataSource } from 'typeorm';
import { User } from '../api/src/users/user.entity';
import { Role } from '../api/src/users/role.entity';
import { Permission } from '../api/src/users/permission.entity';
import { Airport } from '../api/src/airports/airport.entity';
import { Airline } from '../api/src/airlines/airline.entity';
import { Flight } from '../api/src/flights/flight.entity';
import { ScreenProfile } from '../api/src/screens/screen-profile.entity';
import { Screen } from '../api/src/screens/screen.entity';
import { Message } from '../api/src/messages/message.entity';
import { TranslationCache } from '../api/src/translations/translation-cache.entity';
import { IntegrationSource } from '../api/src/integrations/integration-source.entity';
import { JobLog } from '../api/src/integrations/job-log.entity';

dotenv.config();

const AppDataSource = new DataSource({
  type: 'mysql',
  host: process.env.DATABASE_HOST || 'localhost',
  port: parseInt(process.env.DATABASE_PORT || '3306'),
  username: process.env.DATABASE_USER || 'root',
  password: process.env.DATABASE_PASSWORD || 'root',
  database: process.env.DATABASE_NAME || 'fids',
  entities: [
    User, Role, Permission, Airport, Airline, Flight,
    ScreenProfile, Screen, Message, TranslationCache,
    IntegrationSource, JobLog
  ],
  synchronize: false,
});

async function cleanDatabase() {
  try {
    await AppDataSource.initialize();
    console.log('🧹 Starting database cleanup...');

    // Disable foreign key checks to avoid constraint errors
    await AppDataSource.query('SET FOREIGN_KEY_CHECKS = 0');

    // Clear all tables in the correct order (reverse dependency order)
    const tables = [
      'job_logs',
      'integration_sources', 
      'translation_cache',
      'messages',
      'screens',
      'screen_profiles',
      'flights',
      'airlines',
      'airports',
      'user_roles',
      'role_permissions', 
      'users',
      'roles',
      'permissions'
    ];

    for (const table of tables) {
      try {
        const result = await AppDataSource.query(`DELETE FROM ${table}`);
        console.log(`   ✓ Cleared ${table} (${result.affectedRows || 0} rows)`);
      } catch (error) {
        console.log(`   ⚠️  Table ${table} might not exist or is already empty`);
      }
    }

    // Reset auto-increment counters
    const resetTables = [
      'permissions',
      'roles', 
      'users',
      'airports',
      'airlines',
      'flights',
      'screen_profiles',
      'screens',
      'messages',
      'translation_cache',
      'integration_sources',
      'job_logs'
    ];

    for (const table of resetTables) {
      try {
        await AppDataSource.query(`ALTER TABLE ${table} AUTO_INCREMENT = 1`);
        console.log(`   ↻ Reset auto-increment for ${table}`);
      } catch (error) {
        // Ignore errors for tables that don't exist or don't have auto-increment
      }
    }

    // Re-enable foreign key checks
    await AppDataSource.query('SET FOREIGN_KEY_CHECKS = 1');

    console.log('✅ Database cleanup completed successfully!');
    console.log('💡 Next steps:');
    console.log('   1. Run: npm run seed (to populate with test data)');
    console.log('   2. Or run: npm run migration:run (to use migration seed)');

  } catch (error) {
    console.error('❌ Error cleaning database:', error);
    process.exit(1);
  } finally {
    await AppDataSource.destroy();
  }
}

cleanDatabase();
