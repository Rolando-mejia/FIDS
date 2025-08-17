-- FIDS Database Initial Schema Migration
-- Generated on August 16, 2025
-- Order: Independent entities first, then entities with dependencies

-- =============================================================================
-- 1. INDEPENDENT ENTITIES (No foreign key dependencies)
-- =============================================================================

-- Permissions table
CREATE TABLE permissions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) UNIQUE NOT NULL,
    description TEXT NULL,
    resource VARCHAR(255) NULL,
    action VARCHAR(255) NULL,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Airlines table
CREATE TABLE airlines (
    id INT AUTO_INCREMENT PRIMARY KEY,
    iata VARCHAR(2) UNIQUE NOT NULL,
    icao VARCHAR(3) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    logoUrl VARCHAR(500) NULL,
    isActive BOOLEAN DEFAULT TRUE,
    country VARCHAR(255) NULL,
    website VARCHAR(500) NULL,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Airports table
CREATE TABLE airports (
    id INT AUTO_INCREMENT PRIMARY KEY,
    iata VARCHAR(3) UNIQUE NOT NULL,
    icao VARCHAR(4) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    timezone VARCHAR(100) NOT NULL,
    country VARCHAR(255) NOT NULL,
    city VARCHAR(255) NOT NULL,
    isActive BOOLEAN DEFAULT TRUE,
    latitude DECIMAL(10,6) NULL,
    longitude DECIMAL(10,6) NULL,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Screen Profiles table
CREATE TABLE screen_profiles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    layout VARCHAR(255) DEFAULT 'default',
    theme ENUM('day', 'night') DEFAULT 'day',
    rotationLanguages TEXT DEFAULT 'es,en',
    rotationIntervalSec INT DEFAULT 30,
    filters JSON NULL,
    mode ENUM('arrivals', 'departures', 'all') DEFAULT 'all',
    isActive BOOLEAN DEFAULT TRUE,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Translation Cache table
CREATE TABLE translation_cache (
    id INT AUTO_INCREMENT PRIMARY KEY,
    `key` VARCHAR(500) NOT NULL,
    lang ENUM('es', 'en', 'de') NOT NULL,
    text TEXT NOT NULL,
    provider VARCHAR(100) DEFAULT 'mock',
    checksum VARCHAR(255) NULL,
    expiresAt TIMESTAMP NULL,
    usageCount INT DEFAULT 0,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY unique_key_lang (`key`, lang),
    INDEX idx_expires_at (expiresAt)
);

-- Job Logs table
CREATE TABLE job_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    queue VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    status ENUM('pending', 'processing', 'completed', 'failed') NOT NULL,
    attempts INT DEFAULT 0,
    error TEXT NULL,
    data JSON NULL,
    startedAt TIMESTAMP NULL,
    completedAt TIMESTAMP NULL,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_queue_name (queue, name),
    INDEX idx_status (status)
);

-- =============================================================================
-- 2. SECOND LEVEL DEPENDENCIES
-- =============================================================================

-- Roles table (depends on permissions via junction table)
CREATE TABLE roles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) UNIQUE NOT NULL,
    description TEXT NULL,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Role-Permission junction table
CREATE TABLE roles_permissions_permissions (
    rolesId INT NOT NULL,
    permissionsId INT NOT NULL,
    PRIMARY KEY (rolesId, permissionsId),
    FOREIGN KEY (rolesId) REFERENCES roles(id) ON DELETE CASCADE,
    FOREIGN KEY (permissionsId) REFERENCES permissions(id) ON DELETE CASCADE
);

-- Integration Sources table (depends on airports)
CREATE TABLE integration_sources (
    id INT AUTO_INCREMENT PRIMARY KEY,
    type ENUM('AODB', 'FlightStats', 'FlightAware', 'SITA') NOT NULL,
    config JSON NOT NULL,
    status VARCHAR(100) DEFAULT 'active',
    airportId INT NOT NULL,
    isActive BOOLEAN DEFAULT TRUE,
    lastSyncAt TIMESTAMP NULL,
    syncCount INT DEFAULT 0,
    errorCount INT DEFAULT 0,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (airportId) REFERENCES airports(id) ON DELETE CASCADE
);

-- Messages table (depends on airports)
CREATE TABLE messages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    type ENUM('alert', 'info', 'ad') NOT NULL,
    content TEXT NOT NULL,
    priority INT DEFAULT 1,
    activeFrom TIMESTAMP NOT NULL,
    activeTo TIMESTAMP NOT NULL,
    airportId INT NOT NULL,
    screenTargeting JSON NULL,
    isActive BOOLEAN DEFAULT TRUE,
    title VARCHAR(500) NULL,
    requiresTranslation BOOLEAN DEFAULT FALSE,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (airportId) REFERENCES airports(id) ON DELETE CASCADE,
    INDEX idx_active_period (activeFrom, activeTo),
    INDEX idx_airport (airportId)
);

-- Screens table (depends on airports and screen_profiles)
CREATE TABLE screens (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    airportId INT NOT NULL,
    profileId INT NOT NULL,
    isActive BOOLEAN DEFAULT TRUE,
    tags TEXT NULL,
    location VARCHAR(500) NULL,
    description TEXT NULL,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (airportId) REFERENCES airports(id) ON DELETE CASCADE,
    FOREIGN KEY (profileId) REFERENCES screen_profiles(id) ON DELETE CASCADE,
    UNIQUE KEY unique_name_airport (name, airportId)
);

-- =============================================================================
-- 3. THIRD LEVEL DEPENDENCIES
-- =============================================================================

-- Users table (depends on roles and airports)
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    passwordHash VARCHAR(255) NOT NULL,
    isActive BOOLEAN DEFAULT TRUE,
    airportId INT NULL,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (airportId) REFERENCES airports(id) ON DELETE SET NULL
);

-- User-Role junction table
CREATE TABLE users_roles_roles (
    usersId INT NOT NULL,
    rolesId INT NOT NULL,
    PRIMARY KEY (usersId, rolesId),
    FOREIGN KEY (usersId) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (rolesId) REFERENCES roles(id) ON DELETE CASCADE
);

-- Flights table (depends on airlines and airports)
CREATE TABLE flights (
    id INT AUTO_INCREMENT PRIMARY KEY,
    flightNumber VARCHAR(100) NOT NULL,
    airlineId INT NOT NULL,
    originAirportId INT NOT NULL,
    destinationAirportId INT NOT NULL,
    scheduledTime TIMESTAMP NOT NULL,
    estimatedTime TIMESTAMP NULL,
    actualTime TIMESTAMP NULL,
    gate VARCHAR(50) NULL,
    belt VARCHAR(50) NULL,
    terminal VARCHAR(50) NULL,
    status ENUM('SCHEDULED', 'DELAYED', 'ON_TIME', 'BOARDING', 'DEPARTED', 'ARRIVED', 'CANCELLED', 'DIVERTED') DEFAULT 'SCHEDULED',
    lastSource VARCHAR(255) NULL,
    extraMeta JSON NULL,
    airportId INT NOT NULL,
    type VARCHAR(50) DEFAULT 'departure',
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (airlineId) REFERENCES airlines(id) ON DELETE CASCADE,
    FOREIGN KEY (originAirportId) REFERENCES airports(id) ON DELETE CASCADE,
    FOREIGN KEY (destinationAirportId) REFERENCES airports(id) ON DELETE CASCADE,
    FOREIGN KEY (airportId) REFERENCES airports(id) ON DELETE CASCADE,
    INDEX idx_flight_scheduled (flightNumber, scheduledTime),
    INDEX idx_airport (airportId),
    INDEX idx_status (status)
);

-- =============================================================================
-- 4. SAMPLE DATA INSERTION
-- =============================================================================

-- Insert sample permissions
INSERT INTO permissions (name, description, resource, action) VALUES
('flights.read', 'Read flight information', 'flights', 'read'),
('flights.write', 'Create and update flights', 'flights', 'write'),
('users.admin', 'Full user management access', 'users', 'admin');

-- Insert sample airlines
INSERT INTO airlines (iata, icao, name, logoUrl, country, website) VALUES
('AA', 'AAL', 'American Airlines', 'https://example.com/aa-logo.png', 'United States', 'https://www.aa.com'),
('DL', 'DAL', 'Delta Air Lines', 'https://example.com/dl-logo.png', 'United States', 'https://www.delta.com'),
('LH', 'DLH', 'Lufthansa', 'https://example.com/lh-logo.png', 'Germany', 'https://www.lufthansa.com');

-- Insert sample airports
INSERT INTO airports (iata, icao, name, timezone, country, city, latitude, longitude) VALUES
('LAX', 'KLAX', 'Los Angeles International Airport', 'America/Los_Angeles', 'United States', 'Los Angeles', 33.942536, -118.408075),
('JFK', 'KJFK', 'John F. Kennedy International Airport', 'America/New_York', 'United States', 'New York', 40.639751, -73.778925),
('FRA', 'EDDF', 'Frankfurt Airport', 'Europe/Berlin', 'Germany', 'Frankfurt', 50.033333, 8.570556);

-- Insert sample screen profiles
INSERT INTO screen_profiles (name, layout, theme, mode) VALUES
('Default Departures', 'grid', 'day', 'departures'),
('Default Arrivals', 'list', 'day', 'arrivals'),
('Night Display', 'minimal', 'night', 'all');

-- Insert sample translation cache entries
INSERT INTO translation_cache (`key`, lang, text, provider) VALUES
('flight.delayed', 'en', 'Delayed', 'mock'),
('flight.delayed', 'es', 'Retrasado', 'mock'),
('flight.boarding', 'en', 'Boarding', 'mock');

-- Insert sample job logs
INSERT INTO job_logs (queue, name, status, attempts, startedAt, completedAt) VALUES
('flight-sync', 'sync-aodb-data', 'completed', 1, '2025-08-16 10:00:00', '2025-08-16 10:05:00'),
('notifications', 'send-delay-alert', 'completed', 1, '2025-08-16 11:00:00', '2025-08-16 11:01:00'),
('cleanup', 'archive-old-flights', 'pending', 0, NULL, NULL);

-- Insert sample roles
INSERT INTO roles (name, description) VALUES
('admin', 'System administrator with full access'),
('operator', 'Airport operator with flight management access'),
('viewer', 'Read-only access to flight information');

-- Link roles with permissions
INSERT INTO roles_permissions_permissions (rolesId, permissionsId) VALUES
(1, 1), (1, 2), (1, 3), -- admin has all permissions
(2, 1), (2, 2),         -- operator has read and write for flights
(3, 1);                 -- viewer has only read access

-- Insert sample integration sources
INSERT INTO integration_sources (type, config, airportId) VALUES
('AODB', '{"endpoint": "https://lax-aodb.example.com", "apiKey": "secret123"}', 1),
('FlightStats', '{"apiKey": "fs_key_456", "updateInterval": 300}', 2),
('SITA', '{"endpoint": "https://sita-fra.example.com", "credentials": "encrypted"}', 3);

-- Insert sample messages
INSERT INTO messages (type, content, priority, activeFrom, activeTo, airportId, title) VALUES
('info', 'Welcome to Los Angeles International Airport', 1, '2025-08-16 00:00:00', '2025-12-31 23:59:59', 1, 'Welcome Message'),
('alert', 'Security checkpoint delays expected', 2, '2025-08-16 06:00:00', '2025-08-16 18:00:00', 2, 'Security Alert'),
('ad', 'Duty-free shopping available in Terminal 1', 1, '2025-08-16 00:00:00', '2025-09-30 23:59:59', 3, 'Shopping Ad');

-- Insert sample screens
INSERT INTO screens (name, airportId, profileId, location, description) VALUES
('Gate A1 Display', 1, 1, 'Terminal A, Gate A1', 'Departure information display'),
('Arrivals Hall Main', 2, 2, 'Main Arrivals Hall', 'Central arrivals information'),
('Terminal 1 Overview', 3, 3, 'Terminal 1 Entrance', 'General flight information display');

-- Insert sample users
INSERT INTO users (email, passwordHash, airportId) VALUES
('admin@lax.com', '$2b$10$rQ8K8O.2YQxrjxE7WJ1I5eVJx9hB.Qf3N5vL6mG8sT2aZ4pR7wE3x', 1),
('operator@jfk.com', '$2b$10$sR9L9P.3ZRyskxF8XK2J6fWKy0iC.Rg4O6wM7nH9tU3bA5qS8xF4y', 2),
('viewer@fra.com', '$2b$10$tS0M0Q.4ASztlxG9YL3K7gXLz1jD.Sh5P7xN8oI0uV4cB6rT9yG5z', 3);

-- Link users with roles
INSERT INTO users_roles_roles (usersId, rolesId) VALUES
(1, 1), -- admin user has admin role
(2, 2), -- operator user has operator role
(3, 3); -- viewer user has viewer role

-- Insert sample flights
INSERT INTO flights (flightNumber, airlineId, originAirportId, destinationAirportId, scheduledTime, airportId, type, status, gate, terminal) VALUES
('AA123', 1, 1, 2, '2025-08-16 14:30:00', 1, 'departure', 'SCHEDULED', 'A12', 'Terminal 4'),
('DL456', 2, 2, 3, '2025-08-16 16:45:00', 2, 'departure', 'BOARDING', 'B23', 'Terminal 2'),
('LH789', 3, 3, 1, '2025-08-16 18:20:00', 3, 'departure', 'DELAYED', 'C15', 'Terminal 1');

-- =============================================================================
-- MIGRATION COMPLETE
-- =============================================================================

-- Add indexes for better performance
CREATE INDEX idx_flights_departure_time ON flights(scheduledTime, type);
CREATE INDEX idx_messages_active ON messages(isActive, activeFrom, activeTo);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_screens_airport ON screens(airportId, isActive);

-- Set final table engine optimizations
ALTER TABLE flights ENGINE=InnoDB;
ALTER TABLE messages ENGINE=InnoDB;
ALTER TABLE users ENGINE=InnoDB;
ALTER TABLE screens ENGINE=InnoDB;

-- Migration completed successfully
SELECT 'Initial FIDS schema migration completed successfully!' as status;
