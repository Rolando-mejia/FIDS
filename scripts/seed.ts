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
import * as bcrypt from 'bcrypt';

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
    ScreenProfile, Screen, Message,
  ],
  synchronize: false,
});

async function seed() {
  try {
    await AppDataSource.initialize();
    console.log('🌱 Starting database seeding...');

    // Create permissions
    console.log('📝 Creating permissions...');
    const permissionRepo = AppDataSource.getRepository(Permission);
    
    const permissions = [
      { name: 'flights:read', description: 'Read flights', resource: 'flights', action: 'read' },
      { name: 'flights:write', description: 'Write flights', resource: 'flights', action: 'write' },
      { name: 'flights:delete', description: 'Delete flights', resource: 'flights', action: 'delete' },
      { name: 'screens:read', description: 'Read screens', resource: 'screens', action: 'read' },
      { name: 'screens:write', description: 'Write screens', resource: 'screens', action: 'write' },
      { name: 'users:read', description: 'Read users', resource: 'users', action: 'read' },
      { name: 'users:write', description: 'Write users', resource: 'users', action: 'write' },
      { name: 'messages:read', description: 'Read messages', resource: 'messages', action: 'read' },
      { name: 'messages:write', description: 'Write messages', resource: 'messages', action: 'write' },
    ];

    for (const permData of permissions) {
      const exists = await permissionRepo.findOne({ where: { name: permData.name } });
      if (!exists) {
        const permission = permissionRepo.create(permData);
        await permissionRepo.save(permission);
      }
    }

    // Create roles
    console.log('👥 Creating roles...');
    const roleRepo = AppDataSource.getRepository(Role);
    
    const adminRole = await roleRepo.findOne({ where: { name: 'admin' } });
    if (!adminRole) {
      const allPermissions = await permissionRepo.find();
      const adminRoleEntity = roleRepo.create({
        name: 'admin',
        description: 'Administrator with full access',
        permissions: allPermissions,
      });
      await roleRepo.save(adminRoleEntity);
    }

    const operatorRole = await roleRepo.findOne({ where: { name: 'operator' } });
    if (!operatorRole) {
      const operatorPermissions = await permissionRepo.find({
        where: [
          { name: 'flights:read' },
          { name: 'flights:write' },
          { name: 'screens:read' },
          { name: 'messages:read' },
          { name: 'messages:write' },
        ],
      });
      const operatorRoleEntity = roleRepo.create({
        name: 'operator',
        description: 'Airport operator',
        permissions: operatorPermissions,
      });
      await roleRepo.save(operatorRoleEntity);
    }

    const viewerRole = await roleRepo.findOne({ where: { name: 'viewer' } });
    if (!viewerRole) {
      const viewerPermissions = await permissionRepo.find({
        where: [
          { name: 'flights:read' },
          { name: 'screens:read' },
          { name: 'messages:read' },
        ],
      });
      const viewerRoleEntity = roleRepo.create({
        name: 'viewer',
        description: 'Read-only access',
        permissions: viewerPermissions,
      });
      await roleRepo.save(viewerRoleEntity);
    }

    // Create airports
    console.log('✈️ Creating airports...');
    const airportRepo = AppDataSource.getRepository(Airport);
    
    const airports = [
      {
        iata: 'SAL',
        icao: 'MSLP',
        name: 'Aeropuerto Internacional de El Salvador',
        timezone: 'America/El_Salvador',
        country: 'El Salvador',
        city: 'San Salvador',
        latitude: 13.4409,
        longitude: -89.0556,
      },
      {
        iata: 'LAX',
        icao: 'KLAX',
        name: 'Los Angeles International Airport',
        timezone: 'America/Los_Angeles',
        country: 'United States',
        city: 'Los Angeles',
        latitude: 33.9425,
        longitude: -118.4081,
      },
      {
        iata: 'MIA',
        icao: 'KMIA',
        name: 'Miami International Airport',
        timezone: 'America/New_York',
        country: 'United States',
        city: 'Miami',
        latitude: 25.7617,
        longitude: -80.1918,
      },
    ];

    for (const airportData of airports) {
      const exists = await airportRepo.findOne({ where: { iata: airportData.iata } });
      if (!exists) {
        const airport = airportRepo.create(airportData);
        await airportRepo.save(airport);
      }
    }

    // Create airlines
    console.log('🛫 Creating airlines...');
    const airlineRepo = AppDataSource.getRepository(Airline);
    
    const airlines = [
      {
        iata: 'AA',
        icao: 'AAL',
        name: 'American Airlines',
        country: 'United States',
        logoUrl: 'https://upload.wikimedia.org/wikipedia/en/thumb/2/23/American_Airlines_logo_2013.svg/200px-American_Airlines_logo_2013.svg.png',
      },
      {
        iata: 'TA',
        icao: 'TAI',
        name: 'TACA Airlines',
        country: 'El Salvador',
        logoUrl: null,
      },
      {
        iata: 'UA',
        icao: 'UAL',
        name: 'United Airlines',
        country: 'United States',
        logoUrl: null,
      },
      {
        iata: 'CM',
        icao: 'CMP',
        name: 'Copa Airlines',
        country: 'Panama',
        logoUrl: null,
      },
    ];

    for (const airlineData of airlines) {
      const exists = await airlineRepo.findOne({ where: { iata: airlineData.iata } });
      if (!exists) {
        const airline = airlineRepo.create(airlineData);
        await airlineRepo.save(airline);
      }
    }

    // Get created entities for relationships
    const salAirport = await airportRepo.findOne({ where: { iata: 'SAL' } });
    const laxAirport = await airportRepo.findOne({ where: { iata: 'LAX' } });
    const miaAirport = await airportRepo.findOne({ where: { iata: 'MIA' } });
    const adminRoleEntity = await roleRepo.findOne({ where: { name: 'admin' }, relations: ['permissions'] });
    const operatorRoleEntity = await roleRepo.findOne({ where: { name: 'operator' }, relations: ['permissions'] });

    // Create admin user
    console.log('👤 Creating admin user...');
    const userRepo = AppDataSource.getRepository(User);
    
    const adminExists = await userRepo.findOne({ where: { email: 'admin@fids.com' } });
    if (!adminExists && adminRoleEntity && salAirport) {
      const hashedPassword = await bcrypt.hash('admin123', 10);
      const adminUser = userRepo.create({
        email: 'admin@fids.com',
        passwordHash: hashedPassword,
        roles: [adminRoleEntity],
        airport: salAirport,
        airportId: salAirport.id,
      });
      await userRepo.save(adminUser);
    }

    // Create operator user
    const operatorExists = await userRepo.findOne({ where: { email: 'operator@fids.com' } });
    if (!operatorExists && operatorRoleEntity && salAirport) {
      const hashedPassword = await bcrypt.hash('operator123', 10);
      const operatorUser = userRepo.create({
        email: 'operator@fids.com',
        passwordHash: hashedPassword,
        roles: [operatorRoleEntity],
        airport: salAirport,
        airportId: salAirport.id,
      });
      await userRepo.save(operatorUser);
    }

    // Create screen profiles
    console.log('📺 Creating screen profiles...');
    const profileRepo = AppDataSource.getRepository(ScreenProfile);
    
    const profiles = [
      {
        name: 'Departures Display',
        layout: 'departures_grid',
        theme: 'day',
        rotationLanguages: ['es', 'en'],
        rotationIntervalSec: 30,
        mode: 'departures',
        filters: { showNextHours: 12 },
      },
      {
        name: 'Arrivals Display',
        layout: 'arrivals_grid',
        theme: 'day',
        rotationLanguages: ['es', 'en'],
        rotationIntervalSec: 30,
        mode: 'arrivals',
        filters: { showNextHours: 12 },
      },
      {
        name: 'Mixed Display',
        layout: 'mixed_grid',
        theme: 'day',
        rotationLanguages: ['es', 'en', 'de'],
        rotationIntervalSec: 45,
        mode: 'all',
        filters: { showNextHours: 8 },
      },
    ];

    for (const profileData of profiles) {
      const exists = await profileRepo.findOne({ where: { name: profileData.name } });
      if (!exists) {
        const profile = profileRepo.create(profileData);
        await profileRepo.save(profile);
      }
    }

    // Create screens
    console.log('🖥️ Creating screens...');
    const screenRepo = AppDataSource.getRepository(Screen);
    
    const departuresProfile = await profileRepo.findOne({ where: { name: 'Departures Display' } });
    const arrivalsProfile = await profileRepo.findOne({ where: { name: 'Arrivals Display' } });
    
    if (salAirport && departuresProfile && arrivalsProfile) {
      const screens = [
        {
          name: 'Terminal A - Departures',
          airport: salAirport,
          airportId: salAirport.id,
          profile: departuresProfile,
          profileId: departuresProfile.id,
          location: 'Terminal A, Check-in Area',
          description: 'Main departures display in Terminal A',
          tags: ['departures', 'terminal-a'],
        },
        {
          name: 'Terminal A - Arrivals',
          airport: salAirport,
          airportId: salAirport.id,
          profile: arrivalsProfile,
          profileId: arrivalsProfile.id,
          location: 'Terminal A, Baggage Claim',
          description: 'Main arrivals display in Terminal A',
          tags: ['arrivals', 'terminal-a'],
        },
      ];

      for (const screenData of screens) {
        const exists = await screenRepo.findOne({ 
          where: { name: screenData.name, airportId: screenData.airportId } 
        });
        if (!exists) {
          const screen = screenRepo.create(screenData);
          await screenRepo.save(screen);
        }
      }
    }

    // Create sample flights
    console.log('✈️ Creating sample flights...');
    const flightRepo = AppDataSource.getRepository(Flight);
    
    const aaAirline = await airlineRepo.findOne({ where: { iata: 'AA' } });
    const taAirline = await airlineRepo.findOne({ where: { iata: 'TA' } });
    const uaAirline = await airlineRepo.findOne({ where: { iata: 'UA' } });
    
    if (salAirport && laxAirport && miaAirport && aaAirline && taAirline && uaAirline) {
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      
      const flights = [
        // Departures from SAL
        {
          flightNumber: 'AA123',
          airline: aaAirline,
          airlineId: aaAirline.id,
          originAirport: salAirport,
          originAirportId: salAirport.id,
          destinationAirport: miaAirport,
          destinationAirportId: miaAirport.id,
          scheduledTime: new Date(today.getTime() + 10 * 60 * 60 * 1000), // 10 AM
          estimatedTime: new Date(today.getTime() + 10 * 60 * 60 * 1000 + 15 * 60 * 1000), // 10:15 AM
          gate: 'A12',
          terminal: '1',
          status: 'DELAYED',
          airport: salAirport,
          airportId: salAirport.id,
          type: 'departure',
        },
        {
          flightNumber: 'TA456',
          airline: taAirline,
          airlineId: taAirline.id,
          originAirport: salAirport,
          originAirportId: salAirport.id,
          destinationAirport: laxAirport,
          destinationAirportId: laxAirport.id,
          scheduledTime: new Date(today.getTime() + 14 * 60 * 60 * 1000), // 2 PM
          estimatedTime: new Date(today.getTime() + 14 * 60 * 60 * 1000),
          gate: 'B05',
          terminal: '1',
          status: 'ON_TIME',
          airport: salAirport,
          airportId: salAirport.id,
          type: 'departure',
        },
        // Arrivals to SAL
        {
          flightNumber: 'UA789',
          airline: uaAirline,
          airlineId: uaAirline.id,
          originAirport: laxAirport,
          originAirportId: laxAirport.id,
          destinationAirport: salAirport,
          destinationAirportId: salAirport.id,
          scheduledTime: new Date(today.getTime() + 16 * 60 * 60 * 1000), // 4 PM
          estimatedTime: new Date(today.getTime() + 16 * 60 * 60 * 1000),
          belt: 'C3',
          terminal: '1',
          status: 'SCHEDULED',
          airport: salAirport,
          airportId: salAirport.id,
          type: 'arrival',
        },
        {
          flightNumber: 'AA321',
          airline: aaAirline,
          airlineId: aaAirline.id,
          originAirport: miaAirport,
          originAirportId: miaAirport.id,
          destinationAirport: salAirport,
          destinationAirportId: salAirport.id,
          scheduledTime: new Date(today.getTime() + 18 * 60 * 60 * 1000), // 6 PM
          estimatedTime: new Date(today.getTime() + 18 * 60 * 60 * 1000 - 10 * 60 * 1000), // 5:50 PM
          belt: 'A1',
          terminal: '1',
          status: 'ON_TIME',
          airport: salAirport,
          airportId: salAirport.id,
          type: 'arrival',
        },
      ];

      for (const flightData of flights) {
        const exists = await flightRepo.findOne({ 
          where: { 
            flightNumber: flightData.flightNumber,
            scheduledTime: flightData.scheduledTime 
          } 
        });
        if (!exists) {
          const flight = flightRepo.create(flightData);
          await flightRepo.save(flight);
        }
      }
    }

    // Create sample messages
    console.log('📢 Creating sample messages...');
    const messageRepo = AppDataSource.getRepository(Message);
    
    if (salAirport) {
      const messages = [
        {
          type: 'info',
          title: 'Bienvenidos',
          content: 'Bienvenidos al Aeropuerto Internacional de El Salvador. Welcome to El Salvador International Airport.',
          priority: 1,
          activeFrom: new Date(today.getTime() - 24 * 60 * 60 * 1000), // Yesterday
          activeTo: new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000), // Next month
          airport: salAirport,
          airportId: salAirport.id,
          requiresTranslation: true,
        },
        {
          type: 'alert',
          title: 'Mantenimiento programado',
          content: 'Terminal B estará cerrado para mantenimiento de 2:00 AM a 4:00 AM.',
          priority: 3,
          activeFrom: new Date(today.getTime()),
          activeTo: new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000), // Next week
          airport: salAirport,
          airportId: salAirport.id,
          requiresTranslation: true,
        },
      ];

      for (const messageData of messages) {
        const exists = await messageRepo.findOne({ 
          where: { 
            title: messageData.title,
            airportId: messageData.airportId 
          } 
        });
        if (!exists) {
          const message = messageRepo.create(messageData);
          await messageRepo.save(message);
        }
      }
    }

    console.log('✅ Database seeding completed successfully!');
    console.log('📊 Summary:');
    console.log(`   - Permissions: ${await permissionRepo.count()}`);
    console.log(`   - Roles: ${await roleRepo.count()}`);
    console.log(`   - Users: ${await userRepo.count()}`);
    console.log(`   - Airports: ${await airportRepo.count()}`);
    console.log(`   - Airlines: ${await airlineRepo.count()}`);
    console.log(`   - Flights: ${await flightRepo.count()}`);
    console.log(`   - Screen Profiles: ${await profileRepo.count()}`);
    console.log(`   - Screens: ${await screenRepo.count()}`);
    console.log(`   - Messages: ${await messageRepo.count()}`);
    
    console.log('\n🔑 Default credentials:');
    console.log('   Admin: admin@fids.com / admin123');
    console.log('   Operator: operator@fids.com / operator123');

  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  } finally {
    await AppDataSource.destroy();
  }
}

seed();
