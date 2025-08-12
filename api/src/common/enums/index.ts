export enum FlightStatus {
  SCHEDULED = 'SCHEDULED',
  DELAYED = 'DELAYED',
  ON_TIME = 'ON_TIME',
  BOARDING = 'BOARDING',
  DEPARTED = 'DEPARTED',
  ARRIVED = 'ARRIVED',
  CANCELLED = 'CANCELLED',
  DIVERTED = 'DIVERTED',
}

export enum FlightMode {
  ARRIVALS = 'arrivals',
  DEPARTURES = 'departures',
  ALL = 'all',
}

export enum MessageType {
  ALERT = 'alert',
  INFO = 'info',
  AD = 'ad',
}

export enum UserRole {
  ADMIN = 'admin',
  OPERATOR = 'operator',
  VIEWER = 'viewer',
}

export enum IntegrationType {
  AODB = 'AODB',
  FLIGHT_STATS = 'FlightStats',
  FLIGHT_AWARE = 'FlightAware',
  SITA = 'SITA',
}

export enum Language {
  ES = 'es',
  EN = 'en',
  DE = 'de',
}

export enum ScreenTheme {
  DAY = 'day',
  NIGHT = 'night',
}

export enum JobStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed',
}
