import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialMigration1703500000000 implements MigrationInterface {
  name = 'InitialMigration1703500000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create permissions table
    await queryRunner.query(`
      CREATE TABLE \`permissions\` (
        \`id\` int NOT NULL AUTO_INCREMENT,
        \`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        \`updatedAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
        \`name\` varchar(255) NOT NULL,
        \`description\` varchar(255) NULL,
        \`resource\` varchar(255) NULL,
        \`action\` varchar(255) NULL,
        UNIQUE INDEX \`IDX_48ce552495d14eae9b187bb671\` (\`name\`),
        PRIMARY KEY (\`id\`)
      ) ENGINE=InnoDB
    `);

    // Create roles table
    await queryRunner.query(`
      CREATE TABLE \`roles\` (
        \`id\` int NOT NULL AUTO_INCREMENT,
        \`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        \`updatedAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
        \`name\` varchar(255) NOT NULL,
        \`description\` varchar(255) NULL,
        UNIQUE INDEX \`IDX_648e3f5447f725579d7d4ffdfb\` (\`name\`),
        PRIMARY KEY (\`id\`)
      ) ENGINE=InnoDB
    `);

    // Create airports table
    await queryRunner.query(`
      CREATE TABLE \`airports\` (
        \`id\` int NOT NULL AUTO_INCREMENT,
        \`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        \`updatedAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
        \`iata\` varchar(3) NOT NULL,
        \`icao\` varchar(4) NOT NULL,
        \`name\` varchar(255) NOT NULL,
        \`timezone\` varchar(255) NOT NULL,
        \`country\` varchar(255) NOT NULL,
        \`city\` varchar(255) NOT NULL,
        \`isActive\` tinyint NOT NULL DEFAULT 1,
        \`latitude\` decimal(10,6) NULL,
        \`longitude\` decimal(10,6) NULL,
        UNIQUE INDEX \`IDX_airports_iata\` (\`iata\`),
        UNIQUE INDEX \`IDX_airports_icao\` (\`icao\`),
        PRIMARY KEY (\`id\`)
      ) ENGINE=InnoDB
    `);

    // Create users table
    await queryRunner.query(`
      CREATE TABLE \`users\` (
        \`id\` int NOT NULL AUTO_INCREMENT,
        \`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        \`updatedAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
        \`email\` varchar(255) NOT NULL,
        \`passwordHash\` varchar(255) NOT NULL,
        \`isActive\` tinyint NOT NULL DEFAULT 1,
        \`airportId\` int NULL,
        UNIQUE INDEX \`IDX_97672ac88f789774dd47f7c8be\` (\`email\`),
        INDEX \`IDX_users_email\` (\`email\`),
        PRIMARY KEY (\`id\`)
      ) ENGINE=InnoDB
    `);

    // Create airlines table
    await queryRunner.query(`
      CREATE TABLE \`airlines\` (
        \`id\` int NOT NULL AUTO_INCREMENT,
        \`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        \`updatedAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
        \`iata\` varchar(2) NOT NULL,
        \`icao\` varchar(3) NOT NULL,
        \`name\` varchar(255) NOT NULL,
        \`logoUrl\` varchar(255) NULL,
        \`isActive\` tinyint NOT NULL DEFAULT 1,
        \`country\` varchar(255) NULL,
        \`website\` varchar(255) NULL,
        UNIQUE INDEX \`IDX_airlines_iata\` (\`iata\`),
        UNIQUE INDEX \`IDX_airlines_icao\` (\`icao\`),
        PRIMARY KEY (\`id\`)
      ) ENGINE=InnoDB
    `);

    // Create screen_profiles table
    await queryRunner.query(`
      CREATE TABLE \`screen_profiles\` (
        \`id\` int NOT NULL AUTO_INCREMENT,
        \`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        \`updatedAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
        \`name\` varchar(255) NOT NULL,
        \`layout\` varchar(255) NOT NULL DEFAULT 'default',
        \`theme\` enum('day', 'night') NOT NULL DEFAULT 'day',
        \`rotationLanguages\` text NOT NULL DEFAULT 'es,en',
        \`rotationIntervalSec\` int NOT NULL DEFAULT '30',
        \`filters\` json NULL,
        \`mode\` enum('arrivals', 'departures', 'all') NOT NULL DEFAULT 'all',
        \`isActive\` tinyint NOT NULL DEFAULT 1,
        PRIMARY KEY (\`id\`)
      ) ENGINE=InnoDB
    `);

    // Create screens table
    await queryRunner.query(`
      CREATE TABLE \`screens\` (
        \`id\` int NOT NULL AUTO_INCREMENT,
        \`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        \`updatedAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
        \`name\` varchar(255) NOT NULL,
        \`airportId\` int NOT NULL,
        \`profileId\` int NOT NULL,
        \`isActive\` tinyint NOT NULL DEFAULT 1,
        \`tags\` text NULL,
        \`location\` varchar(255) NULL,
        \`description\` varchar(255) NULL,
        UNIQUE INDEX \`IDX_screens_name_airport\` (\`name\`, \`airportId\`),
        PRIMARY KEY (\`id\`)
      ) ENGINE=InnoDB
    `);

    // Create flights table
    await queryRunner.query(`
      CREATE TABLE \`flights\` (
        \`id\` int NOT NULL AUTO_INCREMENT,
        \`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        \`updatedAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
        \`flightNumber\` varchar(255) NOT NULL,
        \`airlineId\` int NOT NULL,
        \`originAirportId\` int NOT NULL,
        \`destinationAirportId\` int NOT NULL,
        \`scheduledTime\` datetime NOT NULL,
        \`estimatedTime\` datetime NULL,
        \`actualTime\` datetime NULL,
        \`gate\` varchar(255) NULL,
        \`belt\` varchar(255) NULL,
        \`terminal\` varchar(255) NULL,
        \`status\` enum('SCHEDULED', 'DELAYED', 'ON_TIME', 'BOARDING', 'DEPARTED', 'ARRIVED', 'CANCELLED', 'DIVERTED') NOT NULL DEFAULT 'SCHEDULED',
        \`lastSource\` varchar(255) NULL,
        \`extraMeta\` json NULL,
        \`airportId\` int NOT NULL,
        \`type\` varchar(255) NOT NULL DEFAULT 'departure',
        INDEX \`IDX_flights_number_time\` (\`flightNumber\`, \`scheduledTime\`),
        INDEX \`IDX_flights_airport\` (\`airportId\`),
        INDEX \`IDX_flights_status\` (\`status\`),
        PRIMARY KEY (\`id\`)
      ) ENGINE=InnoDB
    `);

    // Create messages table
    await queryRunner.query(`
      CREATE TABLE \`messages\` (
        \`id\` int NOT NULL AUTO_INCREMENT,
        \`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        \`updatedAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
        \`type\` enum('alert', 'info', 'ad') NOT NULL,
        \`content\` text NOT NULL,
        \`priority\` int NOT NULL DEFAULT '1',
        \`activeFrom\` datetime NOT NULL,
        \`activeTo\` datetime NOT NULL,
        \`airportId\` int NOT NULL,
        \`screenTargeting\` json NULL,
        \`isActive\` tinyint NOT NULL DEFAULT 1,
        \`title\` varchar(255) NULL,
        \`requiresTranslation\` tinyint NOT NULL DEFAULT 0,
        INDEX \`IDX_messages_active_period\` (\`activeFrom\`, \`activeTo\`),
        INDEX \`IDX_messages_airport\` (\`airportId\`),
        PRIMARY KEY (\`id\`)
      ) ENGINE=InnoDB
    `);

    // Create translation_cache table
    await queryRunner.query(`
      CREATE TABLE \`translation_cache\` (
        \`id\` int NOT NULL AUTO_INCREMENT,
        \`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        \`updatedAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
        \`key\` varchar(255) NOT NULL,
        \`lang\` enum('es', 'en', 'de') NOT NULL,
        \`text\` text NOT NULL,
        \`provider\` varchar(255) NOT NULL DEFAULT 'mock',
        \`checksum\` varchar(255) NULL,
        \`expiresAt\` datetime NULL,
        \`usageCount\` int NOT NULL DEFAULT '0',
        UNIQUE INDEX \`IDX_translation_key_lang\` (\`key\`, \`lang\`),
        INDEX \`IDX_translation_expires\` (\`expiresAt\`),
        PRIMARY KEY (\`id\`)
      ) ENGINE=InnoDB
    `);

    // Create integration_sources table
    await queryRunner.query(`
      CREATE TABLE \`integration_sources\` (
        \`id\` int NOT NULL AUTO_INCREMENT,
        \`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        \`updatedAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
        \`type\` enum('AODB', 'FlightStats', 'FlightAware', 'SITA') NOT NULL,
        \`config\` json NOT NULL,
        \`status\` varchar(255) NOT NULL DEFAULT 'active',
        \`airportId\` int NOT NULL,
        \`isActive\` tinyint NOT NULL DEFAULT 1,
        \`lastSyncAt\` datetime NULL,
        \`syncCount\` int NOT NULL DEFAULT '0',
        \`errorCount\` int NOT NULL DEFAULT '0',
        PRIMARY KEY (\`id\`)
      ) ENGINE=InnoDB
    `);

    // Create job_logs table
    await queryRunner.query(`
      CREATE TABLE \`job_logs\` (
        \`id\` int NOT NULL AUTO_INCREMENT,
        \`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        \`updatedAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
        \`queue\` varchar(255) NOT NULL,
        \`name\` varchar(255) NOT NULL,
        \`status\` enum('pending', 'processing', 'completed', 'failed') NOT NULL,
        \`attempts\` int NOT NULL DEFAULT '0',
        \`error\` text NULL,
        \`data\` json NULL,
        \`startedAt\` datetime NULL,
        \`completedAt\` datetime NULL,
        INDEX \`IDX_job_logs_queue_name\` (\`queue\`, \`name\`),
        INDEX \`IDX_job_logs_status\` (\`status\`),
        PRIMARY KEY (\`id\`)
      ) ENGINE=InnoDB
    `);

    // Create junction tables
    await queryRunner.query(`
      CREATE TABLE \`roles_permissions_permissions\` (
        \`rolesId\` int NOT NULL,
        \`permissionsId\` int NOT NULL,
        INDEX \`IDX_roles_permissions_roles\` (\`rolesId\`),
        INDEX \`IDX_roles_permissions_permissions\` (\`permissionsId\`),
        PRIMARY KEY (\`rolesId\`, \`permissionsId\`)
      ) ENGINE=InnoDB
    `);

    await queryRunner.query(`
      CREATE TABLE \`users_roles_roles\` (
        \`usersId\` int NOT NULL,
        \`rolesId\` int NOT NULL,
        INDEX \`IDX_users_roles_users\` (\`usersId\`),
        INDEX \`IDX_users_roles_roles\` (\`rolesId\`),
        PRIMARY KEY (\`usersId\`, \`rolesId\`)
      ) ENGINE=InnoDB
    `);

    // Add foreign key constraints
    await queryRunner.query(`ALTER TABLE \`users\` ADD CONSTRAINT \`FK_users_airport\` FOREIGN KEY (\`airportId\`) REFERENCES \`airports\`(\`id\`) ON DELETE SET NULL ON UPDATE NO ACTION`);
    await queryRunner.query(`ALTER TABLE \`screens\` ADD CONSTRAINT \`FK_screens_airport\` FOREIGN KEY (\`airportId\`) REFERENCES \`airports\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
    await queryRunner.query(`ALTER TABLE \`screens\` ADD CONSTRAINT \`FK_screens_profile\` FOREIGN KEY (\`profileId\`) REFERENCES \`screen_profiles\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
    await queryRunner.query(`ALTER TABLE \`flights\` ADD CONSTRAINT \`FK_flights_airline\` FOREIGN KEY (\`airlineId\`) REFERENCES \`airlines\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
    await queryRunner.query(`ALTER TABLE \`flights\` ADD CONSTRAINT \`FK_flights_origin\` FOREIGN KEY (\`originAirportId\`) REFERENCES \`airports\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
    await queryRunner.query(`ALTER TABLE \`flights\` ADD CONSTRAINT \`FK_flights_destination\` FOREIGN KEY (\`destinationAirportId\`) REFERENCES \`airports\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
    await queryRunner.query(`ALTER TABLE \`flights\` ADD CONSTRAINT \`FK_flights_airport\` FOREIGN KEY (\`airportId\`) REFERENCES \`airports\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
    await queryRunner.query(`ALTER TABLE \`messages\` ADD CONSTRAINT \`FK_messages_airport\` FOREIGN KEY (\`airportId\`) REFERENCES \`airports\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
    await queryRunner.query(`ALTER TABLE \`integration_sources\` ADD CONSTRAINT \`FK_integration_sources_airport\` FOREIGN KEY (\`airportId\`) REFERENCES \`airports\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
    await queryRunner.query(`ALTER TABLE \`roles_permissions_permissions\` ADD CONSTRAINT \`FK_roles_permissions_roles\` FOREIGN KEY (\`rolesId\`) REFERENCES \`roles\`(\`id\`) ON DELETE CASCADE ON UPDATE CASCADE`);
    await queryRunner.query(`ALTER TABLE \`roles_permissions_permissions\` ADD CONSTRAINT \`FK_roles_permissions_permissions\` FOREIGN KEY (\`permissionsId\`) REFERENCES \`permissions\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
    await queryRunner.query(`ALTER TABLE \`users_roles_roles\` ADD CONSTRAINT \`FK_users_roles_users\` FOREIGN KEY (\`usersId\`) REFERENCES \`users\`(\`id\`) ON DELETE CASCADE ON UPDATE CASCADE`);
    await queryRunner.query(`ALTER TABLE \`users_roles_roles\` ADD CONSTRAINT \`FK_users_roles_roles\` FOREIGN KEY (\`rolesId\`) REFERENCES \`roles\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE \`users_roles_roles\` DROP FOREIGN KEY \`FK_users_roles_roles\``);
    await queryRunner.query(`ALTER TABLE \`users_roles_roles\` DROP FOREIGN KEY \`FK_users_roles_users\``);
    await queryRunner.query(`ALTER TABLE \`roles_permissions_permissions\` DROP FOREIGN KEY \`FK_roles_permissions_permissions\``);
    await queryRunner.query(`ALTER TABLE \`roles_permissions_permissions\` DROP FOREIGN KEY \`FK_roles_permissions_roles\``);
    await queryRunner.query(`ALTER TABLE \`integration_sources\` DROP FOREIGN KEY \`FK_integration_sources_airport\``);
    await queryRunner.query(`ALTER TABLE \`messages\` DROP FOREIGN KEY \`FK_messages_airport\``);
    await queryRunner.query(`ALTER TABLE \`flights\` DROP FOREIGN KEY \`FK_flights_airport\``);
    await queryRunner.query(`ALTER TABLE \`flights\` DROP FOREIGN KEY \`FK_flights_destination\``);
    await queryRunner.query(`ALTER TABLE \`flights\` DROP FOREIGN KEY \`FK_flights_origin\``);
    await queryRunner.query(`ALTER TABLE \`flights\` DROP FOREIGN KEY \`FK_flights_airline\``);
    await queryRunner.query(`ALTER TABLE \`screens\` DROP FOREIGN KEY \`FK_screens_profile\``);
    await queryRunner.query(`ALTER TABLE \`screens\` DROP FOREIGN KEY \`FK_screens_airport\``);
    await queryRunner.query(`ALTER TABLE \`users\` DROP FOREIGN KEY \`FK_users_airport\``);
    await queryRunner.query(`DROP TABLE \`users_roles_roles\``);
    await queryRunner.query(`DROP TABLE \`roles_permissions_permissions\``);
    await queryRunner.query(`DROP TABLE \`job_logs\``);
    await queryRunner.query(`DROP TABLE \`integration_sources\``);
    await queryRunner.query(`DROP TABLE \`translation_cache\``);
    await queryRunner.query(`DROP TABLE \`messages\``);
    await queryRunner.query(`DROP TABLE \`flights\``);
    await queryRunner.query(`DROP TABLE \`screens\``);
    await queryRunner.query(`DROP TABLE \`screen_profiles\``);
    await queryRunner.query(`DROP TABLE \`airlines\``);
    await queryRunner.query(`DROP TABLE \`users\``);
    await queryRunner.query(`DROP TABLE \`airports\``);
    await queryRunner.query(`DROP TABLE \`roles\``);
    await queryRunner.query(`DROP TABLE \`permissions\``);
  }
}
