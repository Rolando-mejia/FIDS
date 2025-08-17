# FIDS API

A NestJS-based API for managing Flight Information Display Systems (FIDS).

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Architecture](#architecture)
- [Prerequisites](#prerequisites)
- [Project Structure](#project-structure)
- [Setup & Installation](#setup--installation)
- [Environment Variables](#environment-variables)
- [Database Configuration](#database-configuration)
- [Local Development](#local-development)
- [API Endpoints](#api-endpoints)
- [WebSocket Integration](#websocket-integration)
- [Translation System](#translation-system)
- [External Integrations](#external-integrations)
- [Testing](#testing)
- [Security](#security)
- [Monitoring & Health](#monitoring--health)
- [Scripts](#scripts)
- [Default Credentials](#default-credentials)
- [Production Deployment](#production-deployment)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)
- [License](#license)
- [Support](#support)

---

## Overview

FIDS API is a comprehensive backend service for managing Flight Information Display Systems, built with NestJS and TypeScript. It provides real-time flight management, screen configuration, messaging, translations, external integrations, authentication, and WebSocket support for airport operations.

## Features

- **Real-time flight management** (arrivals/departures)
- **Smart public screens** with automatic language rotation
- **Advanced messaging system** (alerts, information, advertising)
- **Multilingual support** with intelligent caching
- **External integrations** (AODB, FlightStats, FlightAware, SITA)
- **Robust authentication** (JWT, roles, permissions)
- **WebSocket support** for real-time updates
- **Multi-tenant architecture** (multiple airports)
- **Health monitoring** and KPI tracking

## Architecture

```mermaid
graph TD
  ClientApps --> FIDSBackend
  PublicScreens --> FIDSBackend
  AdminPanel --> FIDSBackend
  FIDSBackend --> NestJSAPIServer
  NestJSAPIServer --> Auth
  NestJSAPIServer --> Flights
  NestJSAPIServer --> Screens
  NestJSAPIServer --> Messages
  NestJSAPIServer --> Integrations
  NestJSAPIServer --> Translations
  NestJSAPIServer --> WebSocketGW
  FIDSBackend --> DataLayer
  DataLayer --> MySQLDB
  DataLayer --> MemoryCache
```

## Prerequisites
- **Node.js**: v18 LTS or higher
- **MySQL**: v8.0 or higher
- **npm**: v8 or higher

## Project Structure

```
api/
├── src/                    # Main application source code
│   ├── auth/              # Authentication module
│   ├── flights/           # Flight management
│   ├── screens/           # Display screen management
│   ├── messages/          # Messaging system
│   ├── translations/      # Multi-language support
│   ├── integrations/      # External integrations
│   ├── users/             # User management
│   ├── airlines/          # Airline entities
│   ├── airports/          # Airport entities
│   ├── health/            # Health check endpoints
│   ├── common/            # Shared utilities
│   └── config/            # Configuration files
├── scripts/               # Utility scripts
├── migrations/            # Database migrations
├── test/                  # Test files
└── config/                # Configuration files
```

## Setup & Installation

### 1. Clone the repository

```bash
git clone https://github.com/your-username/fids-backend.git
cd fids-backend/api
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

```bash
# Copy the example file
cp .env.example .env

# Edit the .env file with your configurations
```

## Environment Variables

Configure the following in your `.env` file:

| Variable                    | Description                    | Example                           |
|----------------------------|--------------------------------|-----------------------------------|
| **Database**               |                                |                                   |
| DATABASE_HOST              | Database host                  | localhost                         |
| DATABASE_PORT              | Database port                  | 3306                              |
| DATABASE_USER              | Database user                  | fids                              |
| DATABASE_PASSWORD          | Database password              | fids123                           |
| DATABASE_NAME              | Database name                  | fids                              |
| **Authentication**         |                                |                                   |
| JWT_SECRET                 | JWT secret key                 | your_super_secret_jwt_key         |
| **Application**            |                                |                                   |
| PORT                       | API port                       | 3000                              |
| NODE_ENV                   | Environment                    | development                       |
| **Translations**           |                                |                                   |
| TRANSLATION_PROVIDER       | Translation service provider   | mock                              |
| GOOGLE_TRANSLATE_API_KEY   | Google Translate API key       | your_google_api_key               |
| MICROSOFT_TRANSLATOR_API_KEY| Microsoft Translator API key  | your_microsoft_api_key            |

**Example .env configuration:**

```env
# Database
DATABASE_HOST=localhost
DATABASE_PORT=3306
DATABASE_USER=fids
DATABASE_PASSWORD=fids123
DATABASE_NAME=fids

# JWT
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production

# Translations
TRANSLATION_PROVIDER=mock
# GOOGLE_TRANSLATE_API_KEY=your_google_api_key  # For Google Translate
# MICROSOFT_TRANSLATOR_API_KEY=your_microsoft_api_key  # For Microsoft Translator
```

## Database Configuration

### 1. Create MySQL database

```sql
CREATE DATABASE fids CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'fids'@'localhost' IDENTIFIED BY 'fids123';
GRANT ALL PRIVILEGES ON fids.* TO 'fids'@'localhost';
FLUSH PRIVILEGES;
```

## Local Development

### 1. Run database migrations

```bash
npm run migration:run
```

### 2. Seed database with sample data

```bash
npm run seed:run
```

### 3. Start development server

```bash
npm run start:dev
```

The application will be available at:
- **API**: http://localhost:3000
- **Swagger Documentation**: http://localhost:3000/docs
- **Health Check**: http://localhost:3000/health

## API Endpoints

### Authentication

```bash
# Login (Password2020!)
POST /auth/login 
Content-Type: application/json
{
  "email": "admin@fids.com",
  "password": "admin123"
}

# Get current user profile 
GET /auth/me
Authorization: Bearer <your-jwt-token>
```

### Flights

```bash
# List flights with filters
GET /flights?mode=departures&airport=SAL&airline=AA&status=DELAYED

# Get specific flight
GET /flights/1

# Create flight (requires authentication)
POST /flights
Authorization: Bearer <token>
Content-Type: application/json
{
  "flightNumber": "AA123",
  "airlineId": 1,
  "originAirportId": 1,
  "destinationAirportId": 2,
  "scheduledTime": "2024-01-15T10:30:00Z",
  "airportId": 1,
  "type": "departure"
}
```

### Public Screens

```bash
# Data for public screen
GET /screens/public?screenId=1&lang=en

# List all screens
GET /screens
```

### Translations

```bash
# Translation preview
POST /translations/preview
Content-Type: application/json
{
  "key": "flight_status",
  "text": "Delayed",
  "langs": ["en", "de"]
}

# Query translation cache
GET /translations/cache?key=flight_status&lang=en
```

## WebSocket Integration

### Connect to flights namespace

```javascript
import io from 'socket.io-client';

const socket = io('http://localhost:3000/flights');

// Join airport updates
socket.emit('join-airport', { airportId: 1 });

// Join specific screen
socket.emit('join-screen', { screenId: 1 });

// Listen to events
socket.on('flight.updated', (flight) => {
  console.log('Flight updated:', flight);
});

socket.on('flight.created', (flight) => {
  console.log('New flight:', flight);
});

socket.on('message.broadcast', (message) => {
  console.log('New message:', message);
});
```

## Translation System

### Provider Configuration

The system supports multiple translation providers:

1. **Mock Provider** (default): Simulated translations for development
2. **Google Translate**: Requires `GOOGLE_TRANSLATE_API_KEY`
3. **Microsoft Translator**: Requires `MICROSOFT_TRANSLATOR_API_KEY`

### Features

- **Intelligent caching**: In-memory and database storage
- **Automatic fallback**: Returns original text if translation fails
- **Preloading**: Common terms are preloaded at startup
- **Language rotation**: Automatic language switching on screens

### Using translations

```typescript
// In a service
const translatedText = await this.translationsService.translate(
  'Flight delayed',
  Language.EN,
  Language.ES
);

// Batch translation
const translations = await this.translationsService.translateBatch(
  ['Departure', 'Arrival', 'Delayed'],
  Language.DE
);
```

## External Integrations

### Configure new integrations

```typescript
// Create new integration source
POST /integrations
{
  "type": "AODB",
  "config": {
    "apiUrl": "https://api.aodb.com",
    "apiKey": "your-api-key",
    "syncInterval": 60
  },
  "airportId": 1
}
```

### Supported providers

- **AODB**: Airport Operational Database
- **FlightStats**: Commercial flight information
- **FlightAware**: Flight tracking
- **SITA**: Airport communications

## Testing

### Run unit tests

```bash
npm run test
```

### Run end-to-end tests

```bash
npm run test:e2e
```

### Generate coverage report

```bash
npm run test:cov
```

## Security

### Role and permission system

```typescript
// Predefined roles
- admin: Full system access
- operator: Flight and message management
- viewer: Read-only access

// Granular permissions
- flights:read, flights:write, flights:delete
- screens:read, screens:write
- users:read, users:write
- messages:read, messages:write
```

### Usage in controllers

```typescript
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN, UserRole.OPERATOR)
@Permissions('flights:write')
@Post('flights')
createFlight(@Body() dto: CreateFlightDto) {
  // Only admins and operators can create flights
}
```

## Monitoring & Health

### Health check endpoints

```bash
# General health check
GET /health

# Liveness probe (for Kubernetes)
GET /health/liveness

# Readiness probe (for Kubernetes)  
GET /health/readiness
```

### Monitored KPIs

- **Update latency**: < 5 seconds (target)
- **Availability**: ≥ 99.9% (target)
- **API response time**: < 200ms (average)
- **WebSocket connections**: Real-time active connections

## Scripts

```bash
# Development
npm run start:dev          # Start server with hot-reload
npm run start:debug        # Start server with debugger

# Production
npm run build              # Build application
npm run start:prod         # Run compiled version

# Database
npm run migration:generate # Generate new migration
npm run migration:run      # Run migrations
npm run migration:revert   # Revert last migration
npm run seed:run           # Seed database

# Code Quality
npm run format             # Format code with Prettier
npm run lint               # Run ESLint
npm run test               # Unit tests
npm run test:e2e           # End-to-end tests
npm run test:cov           # Coverage report

# Documentation
npm run swagger:gen        # Generate openapi.json
```

## Default Credentials

After running `npm run seed:run`:

```
Admin: admin@fids.com / admin123
Operator: operator@fids.com / operator123
```

## Production Deployment

### Important environment variables

```bash
NODE_ENV=production
JWT_SECRET=<generate-secure-secret>
DATABASE_PASSWORD=<secure-password>
```

### Recommended production configuration

1. **Database**: Use SSL connection
2. **Logs**: Configure winston for structured logging
3. **Cache**: Implement Redis for better performance
4. **Load Balancer**: Nginx as reverse proxy
5. **Monitoring**: Integrate with Prometheus/Grafana

## Troubleshooting

### MySQL connection error

```bash
Error: connect ECONNREFUSED 127.0.0.1:3306
```

**Solution:**
1. Verify MySQL is running: `mysql -u root -p`
2. Check credentials in `.env`
3. Verify database exists

### Migration errors

```bash
Error: Table 'fids.users' doesn't exist
```

**Solution:**
```bash
npm run migration:run
npm run seed:run
```

### WebSocket connection fails

```bash
Error: WebSocket connection failed
```

**Solution:**
1. Check `WS_ALLOWED_ORIGINS` in `.env`
2. Verify port 3000 is available
3. Check CORS configuration

### Translations not working

```bash
Warning: Translation provider failed, using fallback
```

**Solution:**
1. Check `TRANSLATION_PROVIDER` configuration
2. If using Google/Microsoft, verify API keys
3. Mock provider always works for development

### High response latency

**Solution:**
1. Check database indexes
2. Monitor active connections: `SHOW PROCESSLIST;`
3. Optimize queries with `EXPLAIN`
4. Consider implementing pagination

## Contributing

1. Fork the project
2. Create a feature branch: `git checkout -b feature/new-feature`
3. Commit changes: `git commit -m 'Add new feature'`
4. Push branch: `git push origin feature/new-feature`
5. Create a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.