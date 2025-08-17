import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1692177600000 implements MigrationInterface {
  name = 'InitialSchema1692177600000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // =============================================================================
    // 1. INDEPENDENT ENTITIES (No foreign key dependencies)
    // =============================================================================

    // Permissions table
    await queryRunner.query(`
      CREATE TABLE \`permissions\` (
        \`id\` int NOT NULL AUTO_INCREMENT,
        \`name\` varchar(255) NOT NULL,
        \`description\` text NULL,
        \`resource\` varchar(255) NULL,
        \`action\` varchar(255) NULL,
        \`createdAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        \`updatedAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
        UNIQUE INDEX \`IDX_permissions_name\` (\`name\`),
        PRIMARY KEY (\`id\`)
      ) ENGINE=InnoDB
    `);

    // Airlines table
    await queryRunner.query(`
      CREATE TABLE \`airlines\` (
        \`id\` int NOT NULL AUTO_INCREMENT,
        \`iata\` varchar(2) NOT NULL,
        \`icao\` varchar(3) NOT NULL,
        \`name\` varchar(255) NOT NULL,
        \`logoUrl\` varchar(500) NULL,
        \`isActive\` tinyint NOT NULL DEFAULT 1,
        \`country\` varchar(255) NULL,
        \`website\` varchar(500) NULL,
        \`createdAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        \`updatedAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
        UNIQUE INDEX \`IDX_airlines_iata\` (\`iata\`),
        UNIQUE INDEX \`IDX_airlines_icao\` (\`icao\`),
        PRIMARY KEY (\`id\`)
      ) ENGINE=InnoDB
    `);

    // Airports table
    await queryRunner.query(`
      CREATE TABLE \`airports\` (
        \`id\` int NOT NULL AUTO_INCREMENT,
        \`iata\` varchar(3) NOT NULL,
        \`icao\` varchar(4) NOT NULL,
        \`name\` varchar(255) NOT NULL,
        \`timezone\` varchar(255) NOT NULL,
        \`country\` varchar(255) NOT NULL,
        \`city\` varchar(255) NOT NULL,
        \`isActive\` tinyint NOT NULL DEFAULT 1,
        \`latitude\` decimal(10,6) NULL,
        \`longitude\` decimal(10,6) NULL,
        \`createdAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        \`updatedAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
        UNIQUE INDEX \`IDX_airports_iata\` (\`iata\`),
        UNIQUE INDEX \`IDX_airports_icao\` (\`icao\`),
        PRIMARY KEY (\`id\`)
      ) ENGINE=InnoDB
    `);

    // Screen Profiles table
    await queryRunner.query(`
      CREATE TABLE \`screen_profiles\` (
        \`id\` int NOT NULL AUTO_INCREMENT,
        \`name\` varchar(255) NOT NULL,
        \`layout\` varchar(255) NOT NULL DEFAULT 'default',
        \`theme\` enum('day', 'night') NOT NULL DEFAULT 'day',
        \`rotationLanguages\` text NOT NULL,
        \`rotationIntervalSec\` int NOT NULL DEFAULT 30,
        \`filters\` json NULL,
        \`mode\` enum('arrivals', 'departures', 'all') NOT NULL DEFAULT 'all',
        \`isActive\` tinyint NOT NULL DEFAULT 1,
        \`createdAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        \`updatedAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
        PRIMARY KEY (\`id\`)
      ) ENGINE=InnoDB
    `);

    // Translation Cache table
    await queryRunner.query(`
      CREATE TABLE \`translation_cache\` (
        \`id\` int NOT NULL AUTO_INCREMENT,
        \`key\` varchar(255) NOT NULL,
        \`lang\` enum('es', 'en', 'de') NOT NULL,
        \`text\` text NOT NULL,
        \`provider\` varchar(255) NOT NULL DEFAULT 'mock',
        \`checksum\` varchar(255) NULL,
        \`expiresAt\` timestamp NULL,
        \`usageCount\` int NOT NULL DEFAULT 0,
        \`createdAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        \`updatedAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
        UNIQUE INDEX \`IDX_translation_cache_key_lang\` (\`key\`, \`lang\`),
        INDEX \`IDX_translation_cache_expiresAt\` (\`expiresAt\`),
        PRIMARY KEY (\`id\`)
      ) ENGINE=InnoDB
    `);

    // Job Logs table
    await queryRunner.query(`
      CREATE TABLE \`job_logs\` (
        \`id\` int NOT NULL AUTO_INCREMENT,
        \`queue\` varchar(255) NOT NULL,
        \`name\` varchar(255) NOT NULL,
        \`status\` enum('pending', 'processing', 'completed', 'failed') NOT NULL,
        \`attempts\` int NOT NULL DEFAULT 0,
        \`error\` text NULL,
        \`data\` json NULL,
        \`startedAt\` timestamp NULL,
        \`completedAt\` timestamp NULL,
        \`createdAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        \`updatedAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
        INDEX \`IDX_job_logs_queue_name\` (\`queue\`, \`name\`),
        INDEX \`IDX_job_logs_status\` (\`status\`),
        PRIMARY KEY (\`id\`)
      ) ENGINE=InnoDB
    `);

    // =============================================================================
    // 2. SECOND LEVEL DEPENDENCIES
    // =============================================================================

    // Roles table
    await queryRunner.query(`
      CREATE TABLE \`roles\` (
        \`id\` int NOT NULL AUTO_INCREMENT,
        \`name\` varchar(255) NOT NULL,
        \`description\` text NULL,
        \`createdAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        \`updatedAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
        UNIQUE INDEX \`IDX_roles_name\` (\`name\`),
        PRIMARY KEY (\`id\`)
      ) ENGINE=InnoDB
    `);

    // Role-Permission junction table
    await queryRunner.query(`
      CREATE TABLE \`roles_permissions_permissions\` (
        \`rolesId\` int NOT NULL,
        \`permissionsId\` int NOT NULL,
        INDEX \`IDX_roles_permissions_rolesId\` (\`rolesId\`),
        INDEX \`IDX_roles_permissions_permissionsId\` (\`permissionsId\`),
        PRIMARY KEY (\`rolesId\`, \`permissionsId\`)
      ) ENGINE=InnoDB
    `);

    // Integration Sources table
    await queryRunner.query(`
      CREATE TABLE \`integration_sources\` (
        \`id\` int NOT NULL AUTO_INCREMENT,
        \`type\` enum('AODB', 'FlightStats', 'FlightAware', 'SITA') NOT NULL,
        \`config\` json NOT NULL,
        \`status\` varchar(255) NOT NULL DEFAULT 'active',
        \`airportId\` int NOT NULL,
        \`isActive\` tinyint NOT NULL DEFAULT 1,
        \`lastSyncAt\` timestamp NULL,
        \`syncCount\` int NOT NULL DEFAULT 0,
        \`errorCount\` int NOT NULL DEFAULT 0,
        \`createdAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        \`updatedAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
        PRIMARY KEY (\`id\`)
      ) ENGINE=InnoDB
    `);

    // Messages table
    await queryRunner.query(`
      CREATE TABLE \`messages\` (
        \`id\` int NOT NULL AUTO_INCREMENT,
        \`type\` enum('alert', 'info', 'ad') NOT NULL,
        \`content\` text NOT NULL,
        \`priority\` int NOT NULL DEFAULT 1,
        \`activeFrom\` timestamp NOT NULL,
        \`activeTo\` timestamp NOT NULL,
        \`airportId\` int NOT NULL,
        \`screenTargeting\` json NULL,
        \`isActive\` tinyint NOT NULL DEFAULT 1,
        \`title\` varchar(255) NULL,
        \`requiresTranslation\` tinyint NOT NULL DEFAULT 0,
        \`createdAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        \`updatedAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
        INDEX \`IDX_messages_activeFrom_activeTo\` (\`activeFrom\`, \`activeTo\`),
        INDEX \`IDX_messages_airportId\` (\`airportId\`),
        PRIMARY KEY (\`id\`)
      ) ENGINE=InnoDB
    `);

    // Screens table
    await queryRunner.query(`
      CREATE TABLE \`screens\` (
        \`id\` int NOT NULL AUTO_INCREMENT,
        \`name\` varchar(255) NOT NULL,
        \`airportId\` int NOT NULL,
        \`profileId\` int NOT NULL,
        \`isActive\` tinyint NOT NULL DEFAULT 1,
        \`tags\` text NULL,
        \`location\` varchar(255) NULL,
        \`description\` text NULL,
        \`createdAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        \`updatedAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
        INDEX \`IDX_screens_name_airportId\` (\`name\`, \`airportId\`),
        PRIMARY KEY (\`id\`)
      ) ENGINE=InnoDB
    `);

    // =============================================================================
    // 3. THIRD LEVEL DEPENDENCIES
    // =============================================================================

    // Users table
    await queryRunner.query(`
      CREATE TABLE \`users\` (
        \`id\` int NOT NULL AUTO_INCREMENT,
        \`email\` varchar(255) NOT NULL,
        \`passwordHash\` varchar(255) NOT NULL,
        \`isActive\` tinyint NOT NULL DEFAULT 1,
        \`airportId\` int NULL,
        \`createdAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        \`updatedAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
        UNIQUE INDEX \`IDX_users_email\` (\`email\`),
        PRIMARY KEY (\`id\`)
      ) ENGINE=InnoDB
    `);

    // User-Role junction table
    await queryRunner.query(`
      CREATE TABLE \`users_roles_roles\` (
        \`usersId\` int NOT NULL,
        \`rolesId\` int NOT NULL,
        INDEX \`IDX_users_roles_usersId\` (\`usersId\`),
        INDEX \`IDX_users_roles_rolesId\` (\`rolesId\`),
        PRIMARY KEY (\`usersId\`, \`rolesId\`)
      ) ENGINE=InnoDB
    `);

    // Flights table
    await queryRunner.query(`
      CREATE TABLE \`flights\` (
        \`id\` int NOT NULL AUTO_INCREMENT,
        \`flightNumber\` varchar(255) NOT NULL,
        \`airlineId\` int NOT NULL,
        \`originAirportId\` int NOT NULL,
        \`destinationAirportId\` int NOT NULL,
        \`scheduledTime\` timestamp NOT NULL,
        \`estimatedTime\` timestamp NULL,
        \`actualTime\` timestamp NULL,
        \`gate\` varchar(255) NULL,
        \`belt\` varchar(255) NULL,
        \`terminal\` varchar(255) NULL,
        \`status\` enum('SCHEDULED', 'DELAYED', 'ON_TIME', 'BOARDING', 'DEPARTED', 'ARRIVED', 'CANCELLED', 'DIVERTED') NOT NULL DEFAULT 'SCHEDULED',
        \`lastSource\` varchar(255) NULL,
        \`extraMeta\` json NULL,
        \`airportId\` int NOT NULL,
        \`type\` varchar(255) NOT NULL DEFAULT 'departure',
        \`createdAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        \`updatedAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
        INDEX \`IDX_flights_flightNumber_scheduledTime\` (\`flightNumber\`, \`scheduledTime\`),
        INDEX \`IDX_flights_airportId\` (\`airportId\`),
        INDEX \`IDX_flights_status\` (\`status\`),
        PRIMARY KEY (\`id\`)
      ) ENGINE=InnoDB
    `);

    // =============================================================================
    // 4. ADD FOREIGN KEY CONSTRAINTS
    // =============================================================================

    await queryRunner.query(`
      ALTER TABLE \`roles_permissions_permissions\` 
      ADD CONSTRAINT \`FK_roles_permissions_rolesId\` 
      FOREIGN KEY (\`rolesId\`) REFERENCES \`roles\`(\`id\`) ON DELETE CASCADE ON UPDATE CASCADE
    `);

    await queryRunner.query(`
      ALTER TABLE \`roles_permissions_permissions\` 
      ADD CONSTRAINT \`FK_roles_permissions_permissionsId\` 
      FOREIGN KEY (\`permissionsId\`) REFERENCES \`permissions\`(\`id\`) ON DELETE CASCADE ON UPDATE CASCADE
    `);

    await queryRunner.query(`
      ALTER TABLE \`integration_sources\` 
      ADD CONSTRAINT \`FK_integration_sources_airportId\` 
      FOREIGN KEY (\`airportId\`) REFERENCES \`airports\`(\`id\`) ON DELETE CASCADE ON UPDATE CASCADE
    `);

    await queryRunner.query(`
      ALTER TABLE \`messages\` 
      ADD CONSTRAINT \`FK_messages_airportId\` 
      FOREIGN KEY (\`airportId\`) REFERENCES \`airports\`(\`id\`) ON DELETE CASCADE ON UPDATE CASCADE
    `);

    await queryRunner.query(`
      ALTER TABLE \`screens\` 
      ADD CONSTRAINT \`FK_screens_airportId\` 
      FOREIGN KEY (\`airportId\`) REFERENCES \`airports\`(\`id\`) ON DELETE CASCADE ON UPDATE CASCADE
    `);

    await queryRunner.query(`
      ALTER TABLE \`screens\` 
      ADD CONSTRAINT \`FK_screens_profileId\` 
      FOREIGN KEY (\`profileId\`) REFERENCES \`screen_profiles\`(\`id\`) ON DELETE CASCADE ON UPDATE CASCADE
    `);

    await queryRunner.query(`
      ALTER TABLE \`users\` 
      ADD CONSTRAINT \`FK_users_airportId\` 
      FOREIGN KEY (\`airportId\`) REFERENCES \`airports\`(\`id\`) ON DELETE SET NULL ON UPDATE CASCADE
    `);

    await queryRunner.query(`
      ALTER TABLE \`users_roles_roles\` 
      ADD CONSTRAINT \`FK_users_roles_usersId\` 
      FOREIGN KEY (\`usersId\`) REFERENCES \`users\`(\`id\`) ON DELETE CASCADE ON UPDATE CASCADE
    `);

    await queryRunner.query(`
      ALTER TABLE \`users_roles_roles\` 
      ADD CONSTRAINT \`FK_users_roles_rolesId\` 
      FOREIGN KEY (\`rolesId\`) REFERENCES \`roles\`(\`id\`) ON DELETE CASCADE ON UPDATE CASCADE
    `);

    await queryRunner.query(`
      ALTER TABLE \`flights\` 
      ADD CONSTRAINT \`FK_flights_airlineId\` 
      FOREIGN KEY (\`airlineId\`) REFERENCES \`airlines\`(\`id\`) ON DELETE CASCADE ON UPDATE CASCADE
    `);

    await queryRunner.query(`
      ALTER TABLE \`flights\` 
      ADD CONSTRAINT \`FK_flights_originAirportId\` 
      FOREIGN KEY (\`originAirportId\`) REFERENCES \`airports\`(\`id\`) ON DELETE CASCADE ON UPDATE CASCADE
    `);

    await queryRunner.query(`
      ALTER TABLE \`flights\` 
      ADD CONSTRAINT \`FK_flights_destinationAirportId\` 
      FOREIGN KEY (\`destinationAirportId\`) REFERENCES \`airports\`(\`id\`) ON DELETE CASCADE ON UPDATE CASCADE
    `);

    await queryRunner.query(`
      ALTER TABLE \`flights\` 
      ADD CONSTRAINT \`FK_flights_airportId\` 
      FOREIGN KEY (\`airportId\`) REFERENCES \`airports\`(\`id\`) ON DELETE CASCADE ON UPDATE CASCADE
    `);

    // =============================================================================
    // 5. INSERT SAMPLE DATA
    // =============================================================================

    // Insert sample permissions
    await queryRunner.query(`
      INSERT INTO \`permissions\` (\`name\`, \`description\`, \`resource\`, \`action\`) VALUES
      ('flights.read', 'Read flight information', 'flights', 'read'),
      ('flights.write', 'Create and update flights', 'flights', 'write'),
      ('users.admin', 'Full user management access', 'users', 'admin')
    `);

    // Insert sample airlines
    await queryRunner.query(`
      INSERT INTO \`airlines\` (\`iata\`, \`icao\`, \`name\`, \`logoUrl\`, \`country\`, \`website\`) VALUES
      ('AA', 'AAL', 'American Airlines', 'https://example.com/aa-logo.png', 'United States', 'https://www.aa.com'),
      ('DL', 'DAL', 'Delta Air Lines', 'https://example.com/dl-logo.png', 'United States', 'https://www.delta.com'),
      ('LH', 'DLH', 'Lufthansa', 'https://example.com/lh-logo.png', 'Germany', 'https://www.lufthansa.com')
    `);

    // Insert sample airports
    await queryRunner.query(`
      INSERT INTO \`airports\` (\`iata\`, \`icao\`, \`name\`, \`timezone\`, \`country\`, \`city\`, \`latitude\`, \`longitude\`) VALUES
      ('LAX', 'KLAX', 'Los Angeles International Airport', 'America/Los_Angeles', 'United States', 'Los Angeles', 33.942536, -118.408075),
      ('JFK', 'KJFK', 'John F. Kennedy International Airport', 'America/New_York', 'United States', 'New York', 40.639751, -73.778925),
      ('FRA', 'EDDF', 'Frankfurt Airport', 'Europe/Berlin', 'Germany', 'Frankfurt', 50.033333, 8.570556)
    `);

    // Insert sample screen profiles
    await queryRunner.query(`
      INSERT INTO \`screen_profiles\` (\`name\`, \`layout\`, \`theme\`, \`mode\`, \`rotationLanguages\`) VALUES
      ('Default Departures', 'grid', 'day', 'departures', 'es,en'),
      ('Default Arrivals', 'list', 'day', 'arrivals', 'es,en'),
      ('Night Display', 'minimal', 'night', 'all', 'es,en')
    `);

    // Insert sample translation cache entries
    await queryRunner.query(`
      INSERT INTO \`translation_cache\` (\`key\`, \`lang\`, \`text\`, \`provider\`) VALUES
      ('flight.delayed', 'en', 'Delayed', 'mock'),
      ('flight.delayed', 'es', 'Retrasado', 'mock'),
      ('flight.boarding', 'en', 'Boarding', 'mock')
    `);

    // Insert sample job logs
    await queryRunner.query(`
      INSERT INTO \`job_logs\` (\`queue\`, \`name\`, \`status\`, \`attempts\`, \`startedAt\`, \`completedAt\`) VALUES
      ('flight-sync', 'sync-aodb-data', 'completed', 1, '2025-08-16 10:00:00', '2025-08-16 10:05:00'),
      ('notifications', 'send-delay-alert', 'completed', 1, '2025-08-16 11:00:00', '2025-08-16 11:01:00'),
      ('cleanup', 'archive-old-flights', 'pending', 0, NULL, NULL)
    `);

    // Insert sample roles
    await queryRunner.query(`
      INSERT INTO \`roles\` (\`name\`, \`description\`) VALUES
      ('admin', 'System administrator with full access'),
      ('operator', 'Airport operator with flight management access'),
      ('viewer', 'Read-only access to flight information')
    `);

    // Link roles with permissions
    await queryRunner.query(`
      INSERT INTO \`roles_permissions_permissions\` (\`rolesId\`, \`permissionsId\`) VALUES
      (1, 1), (1, 2), (1, 3),
      (2, 1), (2, 2),
      (3, 1)
    `);

    // Insert sample integration sources
    await queryRunner.query(`
      INSERT INTO \`integration_sources\` (\`type\`, \`config\`, \`airportId\`) VALUES
      ('AODB', '{"endpoint": "https://lax-aodb.example.com", "apiKey": "secret123"}', 1),
      ('FlightStats', '{"apiKey": "fs_key_456", "updateInterval": 300}', 2),
      ('SITA', '{"endpoint": "https://sita-fra.example.com", "credentials": "encrypted"}', 3)
    `);

    // Insert sample messages
    await queryRunner.query(`
      INSERT INTO \`messages\` (\`type\`, \`content\`, \`priority\`, \`activeFrom\`, \`activeTo\`, \`airportId\`, \`title\`) VALUES
      ('info', 'Welcome to Los Angeles International Airport', 1, '2025-08-16 00:00:00', '2025-12-31 23:59:59', 1, 'Welcome Message'),
      ('alert', 'Security checkpoint delays expected', 2, '2025-08-16 06:00:00', '2025-08-16 18:00:00', 2, 'Security Alert'),
      ('ad', 'Duty-free shopping available in Terminal 1', 1, '2025-08-16 00:00:00', '2025-09-30 23:59:59', 3, 'Shopping Ad')
    `);

    // Insert sample screens
    await queryRunner.query(`
      INSERT INTO \`screens\` (\`name\`, \`airportId\`, \`profileId\`, \`location\`, \`description\`) VALUES
      ('Gate A1 Display', 1, 1, 'Terminal A, Gate A1', 'Departure information display'),
      ('Arrivals Hall Main', 2, 2, 'Main Arrivals Hall', 'Central arrivals information'),
      ('Terminal 1 Overview', 3, 3, 'Terminal 1 Entrance', 'General flight information display')
    `);

    // Insert sample users (using bcrypt hashed passwords: 'password123')
    await queryRunner.query(`
      INSERT INTO \`users\` (\`email\`, \`passwordHash\`, \`airportId\`) VALUES
      ('admin@lax.com', '$2a$12$xUMl21Ayt1mzs2WszLP.XeSrArkSRzmvnJV7G2Sq/Y3.6j4dGisN6', 1),
      ('operator@jfk.com', '$2a$12$xUMl21Ayt1mzs2WszLP.XeSrArkSRzmvnJV7G2Sq/Y3.6j4dGisN6', 2),
      ('viewer@fra.com', '$2a$12$xUMl21Ayt1mzs2WszLP.XeSrArkSRzmvnJV7G2Sq/Y3.6j4dGisN6', 3)
    `);

    // Link users with roles
    await queryRunner.query(`
      INSERT INTO \`users_roles_roles\` (\`usersId\`, \`rolesId\`) VALUES
      (1, 1),
      (2, 2),
      (3, 3)
    `);

    // Insert sample flights
    await queryRunner.query(`
      INSERT INTO \`flights\` (\`flightNumber\`, \`airlineId\`, \`originAirportId\`, \`destinationAirportId\`, \`scheduledTime\`, \`airportId\`, \`type\`, \`status\`, \`gate\`, \`terminal\`) VALUES
      ('AA123', 1, 1, 2, '2025-08-16 14:30:00', 1, 'departure', 'SCHEDULED', 'A12', 'Terminal 4'),
      ('DL456', 2, 2, 3, '2025-08-16 16:45:00', 2, 'departure', 'BOARDING', 'B23', 'Terminal 2'),
      ('LH789', 3, 3, 1, '2025-08-16 18:20:00', 3, 'departure', 'DELAYED', 'C15', 'Terminal 1')
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop tables in reverse order to respect foreign key constraints
    await queryRunner.query(`DROP TABLE \`flights\``);
    await queryRunner.query(`DROP TABLE \`users_roles_roles\``);
    await queryRunner.query(`DROP TABLE \`users\``);
    await queryRunner.query(`DROP TABLE \`screens\``);
    await queryRunner.query(`DROP TABLE \`messages\``);
    await queryRunner.query(`DROP TABLE \`integration_sources\``);
    await queryRunner.query(`DROP TABLE \`roles_permissions_permissions\``);
    await queryRunner.query(`DROP TABLE \`roles\``);
    await queryRunner.query(`DROP TABLE \`job_logs\``);
    await queryRunner.query(`DROP TABLE \`translation_cache\``);
    await queryRunner.query(`DROP TABLE \`screen_profiles\``);
    await queryRunner.query(`DROP TABLE \`airports\``);
    await queryRunner.query(`DROP TABLE \`airlines\``);
    await queryRunner.query(`DROP TABLE \`permissions\``);
  }
}
