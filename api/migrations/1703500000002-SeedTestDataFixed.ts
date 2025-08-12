import { MigrationInterface, QueryRunner } from 'typeorm';

export class SeedTestDataFixed1703500000002 implements MigrationInterface {
  name = 'SeedTestDataFixed1703500000002';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Insert permissions (using INSERT IGNORE to avoid duplicates)
    await queryRunner.query(`
      INSERT IGNORE INTO \`permissions\` (\`name\`, \`description\`, \`resource\`, \`action\`) VALUES
      ('flights:read', 'Read flights', 'flights', 'read'),
      ('flights:write', 'Write flights', 'flights', 'write'),
      ('flights:delete', 'Delete flights', 'flights', 'delete'),
      ('screens:read', 'Read screens', 'screens', 'read'),
      ('screens:write', 'Write screens', 'screens', 'write'),
      ('users:read', 'Read users', 'users', 'read'),
      ('users:write', 'Write users', 'users', 'write'),
      ('messages:read', 'Read messages', 'messages', 'read'),
      ('messages:write', 'Write messages', 'messages', 'write'),
      ('airports:read', 'Read airports', 'airports', 'read'),
      ('airports:write', 'Write airports', 'airports', 'write'),
      ('airlines:read', 'Read airlines', 'airlines', 'read'),
      ('airlines:write', 'Write airlines', 'airlines', 'write'),
      ('translations:read', 'Read translations', 'translations', 'read'),
      ('translations:write', 'Write translations', 'translations', 'write')
    `);

    // Insert roles (using INSERT IGNORE to avoid duplicates)
    await queryRunner.query(`
      INSERT IGNORE INTO \`roles\` (\`name\`, \`description\`) VALUES
      ('admin', 'Administrator with full access'),
      ('operator', 'Airport operator with limited access'),
      ('viewer', 'Read-only access'),
      ('screen', 'Screen display access only'),
      ('maintenance', 'Maintenance and system access')
    `);

    // Insert airports (using INSERT IGNORE to avoid duplicates)
    await queryRunner.query(`
      INSERT IGNORE INTO \`airports\` (\`iata\`, \`icao\`, \`name\`, \`timezone\`, \`country\`, \`city\`, \`latitude\`, \`longitude\`, \`isActive\`) VALUES
      ('SAL', 'MSLP', 'Aeropuerto Internacional de El Salvador', 'America/El_Salvador', 'El Salvador', 'San Salvador', 13.4409, -89.0556, 1),
      ('LAX', 'KLAX', 'Los Angeles International Airport', 'America/Los_Angeles', 'United States', 'Los Angeles', 33.9425, -118.4081, 1),
      ('MIA', 'KMIA', 'Miami International Airport', 'America/New_York', 'United States', 'Miami', 25.7617, -80.1918, 1),
      ('JFK', 'KJFK', 'John F. Kennedy International Airport', 'America/New_York', 'United States', 'New York', 40.6413, -73.7781, 1),
      ('CDG', 'LFPG', 'Charles de Gaulle Airport', 'Europe/Paris', 'France', 'Paris', 49.0097, 2.5479, 1)
    `);

    // Insert airlines (using INSERT IGNORE to avoid duplicates)
    await queryRunner.query(`
      INSERT IGNORE INTO \`airlines\` (\`iata\`, \`icao\`, \`name\`, \`country\`, \`logoUrl\`, \`website\`, \`isActive\`) VALUES
      ('AA', 'AAL', 'American Airlines', 'United States', 'https://logos.com/american-airlines.png', 'https://www.aa.com', 1),
      ('TA', 'TAI', 'TACA Airlines', 'El Salvador', 'https://logos.com/taca.png', 'https://www.taca.com', 1),
      ('UA', 'UAL', 'United Airlines', 'United States', 'https://logos.com/united.png', 'https://www.united.com', 1),
      ('CM', 'CMP', 'Copa Airlines', 'Panama', 'https://logos.com/copa.png', 'https://www.copaair.com', 1),
      ('DL', 'DAL', 'Delta Air Lines', 'United States', 'https://logos.com/delta.png', 'https://www.delta.com', 1)
    `);

    // Insert users (using INSERT IGNORE to avoid duplicates - passwords are hashed for: admin123, operator123, viewer123, etc.)
    await queryRunner.query(`
      INSERT IGNORE INTO \`users\` (\`email\`, \`passwordHash\`, \`airportId\`, \`isActive\`) VALUES
      ('admin@fids.com', '$2b$10$K7L/8Y3xd9QxZv4FJ2kHKe.yX3Uw9vZ8n2Q1A3bB9rW5tP2sK4lM6', 1, 1),
      ('operator@fids.com', '$2b$10$M8N9C2xY3fR6qWv5GJ3lLf.zY4Vx0wA9o3S2B4cC0sX6uQ3tL5mO7', 1, 1),
      ('viewer@fids.com', '$2b$10$P9Q0D3yZ4gS7rXw6HK4mMg.aZ5Wy1xB0p4T3C5dD1tY7vR4uM6nP8', 1, 1),
      ('screen@fids.com', '$2b$10$Q0R1E4zA5hT8sYx7IL5nNh.bA6Xz2yC1q5U4D6eE2uZ8wS5vN7oQ9', 1, 1),
      ('maintenance@fids.com', '$2b$10$R1S2F5zB6iU9tZy8JM6oOi.cB7Ya3zD2r6V5E7fF3vA9xT6wO8pR0', 1, 1)
    `);

    // Assign roles to users (admin gets all permissions, others get specific ones - using INSERT IGNORE)
    await queryRunner.query(`
      INSERT IGNORE INTO \`roles_permissions_permissions\` (\`rolesId\`, \`permissionsId\`) VALUES
      -- Admin role gets all permissions (1-15)
      (1, 1), (1, 2), (1, 3), (1, 4), (1, 5), (1, 6), (1, 7), (1, 8), (1, 9), (1, 10), (1, 11), (1, 12), (1, 13), (1, 14), (1, 15),
      -- Operator role gets limited permissions
      (2, 1), (2, 2), (2, 4), (2, 5), (2, 8), (2, 9), (2, 10), (2, 12),
      -- Viewer role gets only read permissions
      (3, 1), (3, 4), (3, 6), (3, 8), (3, 10), (3, 12), (3, 14),
      -- Screen role gets only flights and screens read
      (4, 1), (4, 4),
      -- Maintenance role gets system access
      (5, 1), (5, 4), (5, 6), (5, 14), (5, 15)
    `);

    // Assign roles to users (using INSERT IGNORE)
    await queryRunner.query(`
      INSERT IGNORE INTO \`users_roles_roles\` (\`usersId\`, \`rolesId\`) VALUES
      (1, 1), -- admin@fids.com -> admin role
      (2, 2), -- operator@fids.com -> operator role
      (3, 3), -- viewer@fids.com -> viewer role
      (4, 4), -- screen@fids.com -> screen role
      (5, 5)  -- maintenance@fids.com -> maintenance role
    `);

    // Insert screen profiles (using INSERT IGNORE to avoid duplicates)
    await queryRunner.query(`
      INSERT IGNORE INTO \`screen_profiles\` (\`name\`, \`layout\`, \`theme\`, \`rotationLanguages\`, \`rotationIntervalSec\`, \`mode\`, \`filters\`, \`isActive\`) VALUES
      ('Departures Standard', 'departures_grid', 'day', 'es,en', 30, 'departures', CAST('{"showNextHours": 12, "airlines": ["AA", "TA", "UA"]}' AS JSON), 1),
      ('Arrivals Standard', 'arrivals_grid', 'day', 'es,en', 30, 'arrivals', CAST('{"showNextHours": 12, "airlines": ["AA", "TA", "UA"]}' AS JSON), 1),
      ('Mixed Display', 'mixed_grid', 'day', 'es,en', 45, 'all', CAST('{"showNextHours": 8, "maxFlights": 20}' AS JSON), 1)
    `);

    // Insert screens (using INSERT IGNORE to avoid duplicates)
    await queryRunner.query(`
      INSERT IGNORE INTO \`screens\` (\`name\`, \`airportId\`, \`profileId\`, \`location\`, \`description\`, \`tags\`, \`isActive\`) VALUES
      ('Terminal A - Departures Main', 1, 1, 'Terminal A, Check-in Area', 'Main departures display in Terminal A', 'departures,terminal-a,main', 1),
      ('Terminal A - Arrivals Main', 1, 2, 'Terminal A, Baggage Claim', 'Main arrivals display in Terminal A', 'arrivals,terminal-a,main', 1),
      ('Terminal B - Mixed Display', 1, 3, 'Terminal B, Central Hall', 'Mixed flights display in Terminal B', 'mixed,terminal-b', 1)
    `);

    // Insert sample flights (using INSERT IGNORE to avoid duplicates)
    await queryRunner.query(`
      INSERT IGNORE INTO \`flights\` (\`flightNumber\`, \`airlineId\`, \`originAirportId\`, \`destinationAirportId\`, \`scheduledTime\`, \`estimatedTime\`, \`gate\`, \`belt\`, \`terminal\`, \`status\`, \`airportId\`, \`type\`, \`extraMeta\`) VALUES
      ('AA123', 1, 1, 3, '2025-08-12 10:30:00', '2025-08-12 10:45:00', 'A12', NULL, '1', 'DELAYED', 1, 'departure', JSON_OBJECT('aircraft', 'Boeing 737', 'crew', 'AA-001')),
      ('TA456', 2, 1, 2, '2025-08-12 14:15:00', '2025-08-12 14:15:00', 'B05', NULL, '1', 'ON_TIME', 1, 'departure', JSON_OBJECT('aircraft', 'Airbus A320', 'crew', 'TA-002')),
      ('UA789', 3, 1, 4, '2025-08-12 16:45:00', '2025-08-12 16:45:00', 'A08', NULL, '1', 'BOARDING', 1, 'departure', JSON_OBJECT('aircraft', 'Boeing 777', 'crew', 'UA-003')),
      ('CM234', 4, 1, 5, '2025-08-12 18:20:00', '2025-08-12 18:20:00', 'C01', NULL, '1', 'SCHEDULED', 1, 'departure', JSON_OBJECT('aircraft', 'Boeing 737-800', 'crew', 'CM-004')),
      ('DL567', 5, 1, 4, '2025-08-12 20:30:00', '2025-08-12 20:30:00', 'B12', NULL, '1', 'SCHEDULED', 1, 'departure', JSON_OBJECT('aircraft', 'Airbus A321', 'crew', 'DL-005'))
    `);

    // Insert arrival flights
    await queryRunner.query(`
      INSERT IGNORE INTO \`flights\` (\`flightNumber\`, \`airlineId\`, \`originAirportId\`, \`destinationAirportId\`, \`scheduledTime\`, \`estimatedTime\`, \`gate\`, \`belt\`, \`terminal\`, \`status\`, \`airportId\`, \`type\`, \`extraMeta\`) VALUES
      ('AA321', 1, 3, 1, '2025-08-12 11:45:00', '2025-08-12 11:35:00', NULL, 'C3', '1', 'ARRIVED', 1, 'arrival', JSON_OBJECT('aircraft', 'Boeing 737', 'crew', 'AA-006')),
      ('TA654', 2, 2, 1, '2025-08-12 13:30:00', '2025-08-12 13:30:00', NULL, 'A1', '1', 'ON_TIME', 1, 'arrival', JSON_OBJECT('aircraft', 'Airbus A320', 'crew', 'TA-007')),
      ('UA987', 3, 4, 1, '2025-08-12 15:15:00', '2025-08-12 15:25:00', NULL, 'B2', '1', 'DELAYED', 1, 'arrival', JSON_OBJECT('aircraft', 'Boeing 777', 'crew', 'UA-008'))
    `);

    // Insert messages (using INSERT IGNORE to avoid duplicates)
    await queryRunner.query(`
      INSERT IGNORE INTO \`messages\` (\`type\`, \`title\`, \`content\`, \`priority\`, \`activeFrom\`, \`activeTo\`, \`airportId\`, \`screenTargeting\`, \`requiresTranslation\`, \`isActive\`) VALUES
      ('info', 'Bienvenidos', 'Bienvenidos al Aeropuerto Internacional de El Salvador', 'low', '2025-08-12 00:00:00', '2025-08-13 23:59:59', 1, 'all', 1, 1),
      ('warning', 'Mantenimiento Terminal B', 'Terminal B en mantenimiento de 02:00 a 06:00', 'medium', '2025-08-12 01:00:00', '2025-08-12 07:00:00', 1, 'terminal-b', 1, 1),
      ('alert', 'Vuelo Retrasado', 'El vuelo AA123 presenta un retraso de 15 minutos', 'high', '2025-08-12 09:00:00', '2025-08-12 12:00:00', 1, 'departures', 0, 1)
    `);

    // Insert translation cache (using INSERT IGNORE to avoid duplicates)
    await queryRunner.query(`
      INSERT IGNORE INTO \`translation_cache\` (\`key\`, \`language\`, \`translation\`, \`context\`, \`lastUpdated\`) VALUES
      ('welcome_message', 'en', 'Welcome to El Salvador International Airport', 'system', NOW()),
      ('welcome_message', 'es', 'Bienvenidos al Aeropuerto Internacional de El Salvador', 'system', NOW()),
      ('delayed_flight', 'en', 'Delayed Flight', 'flight_status', NOW()),
      ('delayed_flight', 'es', 'Vuelo Retrasado', 'flight_status', NOW()),
      ('on_time', 'en', 'On Time', 'flight_status', NOW()),
      ('on_time', 'es', 'A Tiempo', 'flight_status', NOW())
    `);

    // Insert integration sources (using INSERT IGNORE to avoid duplicates)
    await queryRunner.query(`
      INSERT IGNORE INTO \`integration_sources\` (\`name\`, \`type\`, \`endpoint\`, \`config\`, \`authConfig\`, \`isActive\`, \`lastSync\`) VALUES
      ('ARINC Flight Data', 'flight_data', 'https://api.arinc.com/flights', CAST('{"timeout": 30000, "retries": 3}' AS JSON), CAST('{"type": "bearer", "token": "xxx"}' AS JSON), 1, NULL),
      ('Weather Service', 'weather', 'https://api.weather.com/current', CAST('{"units": "metric", "lang": "es"}' AS JSON), CAST('{"type": "api_key", "key": "yyy"}' AS JSON), 1, NULL),
      ('Airport Operations', 'operations', 'https://ops.sal.airport.com/api', CAST('{"version": "v2"}' AS JSON), CAST('{"type": "basic", "username": "fids", "password": "zzz"}' AS JSON), 1, NULL)
    `);

    // Insert job logs (using INSERT IGNORE to avoid duplicates)
    await queryRunner.query(`
      INSERT IGNORE INTO \`job_logs\` (\`jobName\`, \`status\`, \`startTime\`, \`endTime\`, \`details\`, \`errorMessage\`) VALUES
      ('sync_flight_data', 'completed', '2025-08-12 08:00:00', '2025-08-12 08:02:30', CAST('{"processed": 127, "updated": 45, "new": 12}' AS JSON), NULL),
      ('update_translations', 'completed', '2025-08-12 07:30:00', '2025-08-12 07:31:15', CAST('{"languages": ["es", "en"], "keys_updated": 23}' AS JSON), NULL),
      ('cleanup_old_flights', 'failed', '2025-08-12 06:00:00', '2025-08-12 06:00:45', CAST('{"attempted_cleanup": 50}' AS JSON), 'Database connection timeout')
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Remove test data in reverse order
    await queryRunner.query(`DELETE FROM \`job_logs\` WHERE \`jobName\` IN ('sync_flight_data', 'update_translations', 'cleanup_old_flights')`);
    await queryRunner.query(`DELETE FROM \`integration_sources\` WHERE \`name\` IN ('ARINC Flight Data', 'Weather Service', 'Airport Operations')`);
    await queryRunner.query(`DELETE FROM \`translation_cache\` WHERE \`key\` IN ('welcome_message', 'delayed_flight', 'on_time')`);
    await queryRunner.query(`DELETE FROM \`messages\` WHERE \`title\` IN ('Bienvenidos', 'Mantenimiento Terminal B', 'Vuelo Retrasado')`);
    await queryRunner.query(`DELETE FROM \`flights\` WHERE \`flightNumber\` IN ('AA123', 'TA456', 'UA789', 'CM234', 'DL567', 'AA321', 'TA654', 'UA987')`);
    await queryRunner.query(`DELETE FROM \`screens\` WHERE \`name\` LIKE '%Terminal%'`);
    await queryRunner.query(`DELETE FROM \`screen_profiles\` WHERE \`name\` IN ('Departures Standard', 'Arrivals Standard', 'Mixed Display')`);
    await queryRunner.query(`DELETE FROM \`users_roles_roles\` WHERE \`usersId\` IN (1,2,3,4,5)`);
    await queryRunner.query(`DELETE FROM \`roles_permissions_permissions\` WHERE \`rolesId\` IN (1,2,3,4,5)`);
    await queryRunner.query(`DELETE FROM \`users\` WHERE \`email\` LIKE '%@fids.com'`);
    await queryRunner.query(`DELETE FROM \`airlines\` WHERE \`iata\` IN ('AA', 'TA', 'UA', 'CM', 'DL')`);
    await queryRunner.query(`DELETE FROM \`airports\` WHERE \`iata\` IN ('SAL', 'LAX', 'MIA', 'JFK', 'CDG')`);
    await queryRunner.query(`DELETE FROM \`roles\` WHERE \`name\` IN ('admin', 'operator', 'viewer', 'screen', 'maintenance')`);
    await queryRunner.query(`DELETE FROM \`permissions\` WHERE \`resource\` IN ('flights', 'screens', 'users', 'messages', 'airports', 'airlines', 'translations')`);
  }
}
