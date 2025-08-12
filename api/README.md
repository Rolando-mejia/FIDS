# FIDS Backend (NestJS + TypeORM + MySQL)

Sistema de Información de Vuelos (Flight Information Display System) - Backend desarrollado en NestJS con TypeScript, TypeORM y MySQL.

## 📋 Descripción y Objetivos

Este es un backend completo para un sistema FIDS que proporciona:

- **Gestión de vuelos en tiempo real**: Llegadas y salidas con actualizaciones automáticas
- **Sistema de pantallas inteligentes**: Configuración de displays públicos con rotación de idiomas
- **Mensajería avanzada**: Alertas, información y publicidad dirigida
- **Traducciones automáticas**: Soporte multiidioma (ES/EN/DE) con caché inteligente
- **Integraciones externas**: Conectores para AODB, FlightStats, FlightAware y SITA
- **Autenticación robusta**: JWT con roles y permisos granulares
- **WebSockets**: Actualizaciones en tiempo real para pantallas
- **Multi-tenant**: Preparado para múltiples aeropuertos

## 🏗️ Arquitectura

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Client Apps   │    │  Public Screens │    │  Admin Panel    │
└─────────┬───────┘    └─────────┬───────┘    └─────────┬───────┘
          │                      │                      │
          └──────────────────────┼──────────────────────┘
                                 │
        ┌─────────────────────────┼─────────────────────────┐
        │                 FIDS Backend                    │
        │  ┌─────────────────────┼─────────────────────┐   │
        │  │        NestJS API Server                 │   │
        │  │  ┌─────┬─────┬─────┬─────┬─────┬─────┐   │   │
        │  │  │Auth │Flght│Scrn │Msg  │Intgr│Trns │   │   │
        │  │  └─────┴─────┴─────┴─────┴─────┴─────┘   │   │
        │  └─────────────────┬─────────────────────┘   │
        │           ┌────────┴────────┐                │
        │           │  WebSocket GW   │                │
        │           └─────────────────┘                │
        └─────────────────┬─────────────────────────────┘
                          │
        ┌─────────────────┼─────────────────────────────┐
        │             Data Layer                      │
        │  ┌─────────────────┐  ┌─────────────────┐   │
        │  │   MySQL DB      │  │  Memory Cache   │   │
        │  │   (TypeORM)     │  │  (Translations) │   │
        │  └─────────────────┘  └─────────────────┘   │
        └─────────────────────────────────────────────┘
```

## 🛠️ Stack Tecnológico

- **Framework**: NestJS 10 con TypeScript
- **Base de datos**: MySQL con TypeORM
- **Autenticación**: JWT + Passport
- **WebSockets**: Socket.io
- **Documentación**: Swagger/OpenAPI
- **Testing**: Jest
- **Validación**: class-validator/class-transformer
- **Configuración**: @nestjs/config (12-factor)

## 📋 Requisitos Previos

- **Node.js**: v18 LTS o superior
- **MySQL**: v8.0 o superior
- **npm**: v8 o superior

## ⚙️ Configuración

### 1. Clonar el repositorio

```bash
git clone https://github.com/tu-usuario/fids-backend.git
cd fids-backend
```

### 2. Instalar dependencias

```bash
npm install
```

### 3. Configurar variables de entorno

```bash
# Copiar el archivo de ejemplo
cp .env.example .env

# Editar el archivo .env con tus configuraciones
```

**Variables importantes:**

```env
# Base de datos
DATABASE_HOST=localhost
DATABASE_PORT=3306
DATABASE_USER=fids
DATABASE_PASSWORD=fids123
DATABASE_NAME=fids

# JWT
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production

# Traducciones
TRANSLATION_PROVIDER=mock
# GOOGLE_TRANSLATE_API_KEY=your_google_api_key  # Para Google Translate
# MICROSOFT_TRANSLATOR_API_KEY=your_microsoft_api_key  # Para Microsoft Translator
```

### 4. Configurar base de datos MySQL

```sql
CREATE DATABASE fids CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'fids'@'localhost' IDENTIFIED BY 'fids123';
GRANT ALL PRIVILEGES ON fids.* TO 'fids'@'localhost';
FLUSH PRIVILEGES;
```

## 🚀 Desarrollo Local

### 1. Ejecutar migraciones

```bash
npm run migration:run
```

### 2. Poblar base de datos con datos de ejemplo

```bash
npm run seed:run
```

### 3. Iniciar servidor de desarrollo

```bash
npm run start:dev
```

La aplicación estará disponible en:
- **API**: http://localhost:3000
- **Documentación Swagger**: http://localhost:3000/docs
- **Health Check**: http://localhost:3000/health

## 📚 Endpoints Principales

### Autenticación

```bash
# Login
POST /auth/login
Content-Type: application/json
{
  "email": "admin@fids.com",
  "password": "admin123"
}

# Obtener perfil actual
GET /auth/me
Authorization: Bearer <your-jwt-token>
```

### Vuelos

```bash
# Listar vuelos con filtros
GET /flights?mode=departures&airport=SAL&airline=AA&status=DELAYED

# Obtener vuelo específico
GET /flights/1

# Crear vuelo (requiere autenticación)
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

### Pantallas Públicas

```bash
# Datos para pantalla pública
GET /screens/public?screenId=1&lang=en

# Listar todas las pantallas
GET /screens
```

### Traducciones

```bash
# Preview de traducción
POST /translations/preview
Content-Type: application/json
{
  "key": "flight_status",
  "text": "Retrasado",
  "langs": ["en", "de"]
}

# Consultar caché de traducción
GET /translations/cache?key=flight_status&lang=en
```

## 🔌 WebSockets

### Conectarse al namespace de vuelos

```javascript
import io from 'socket.io-client';

const socket = io('http://localhost:3000/flights');

// Unirse a actualizaciones de un aeropuerto
socket.emit('join-airport', { airportId: 1 });

// Unirse a una pantalla específica
socket.emit('join-screen', { screenId: 1 });

// Escuchar eventos
socket.on('flight.updated', (flight) => {
  console.log('Vuelo actualizado:', flight);
});

socket.on('flight.created', (flight) => {
  console.log('Nuevo vuelo:', flight);
});

socket.on('message.broadcast', (message) => {
  console.log('Nuevo mensaje:', message);
});
```

## 🌐 Sistema de Traducciones

### Configuración de Providers

El sistema soporta múltiples proveedores de traducción:

1. **Mock Provider** (por defecto): Traducciones simuladas para desarrollo
2. **Google Translate**: Requiere `GOOGLE_TRANSLATE_API_KEY`
3. **Microsoft Translator**: Requiere `MICROSOFT_TRANSLATOR_API_KEY`

### Características

- **Caché inteligente**: Almacenamiento en memoria y base de datos
- **Fallback automático**: Si falla la traducción, retorna texto original
- **Precarga**: Los términos comunes se precargan al iniciar
- **Rotación de idiomas**: Cambio automático en pantallas según configuración

### Usar traducciones

```typescript
// En un servicio
const translatedText = await this.translationsService.translate(
  'Vuelo retrasado',
  Language.EN,
  Language.ES
);

// Traducción por lotes
const translations = await this.translationsService.translateBatch(
  ['Salida', 'Llegada', 'Retrasado'],
  Language.DE
);
```

## 🔧 Integraciones Externas

### Configurar nuevas integraciones

```typescript
// Crear nueva fuente de integración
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

### Proveedores soportados

- **AODB**: Operational Database
- **FlightStats**: Información de vuelos comerciales
- **FlightAware**: Seguimiento de vuelos
- **SITA**: Comunicaciones aeroportuarias

## 🧪 Testing

### Ejecutar tests unitarios

```bash
npm run test
```

### Ejecutar tests e2e

```bash
npm run test:e2e
```

### Generar reporte de cobertura

```bash
npm run test:cov
```

## 📊 Monitoreo y Salud

### Endpoints de health check

```bash
# Health check general
GET /health

# Liveness probe (para Kubernetes)
GET /health/liveness

# Readiness probe (para Kubernetes)  
GET /health/readiness
```

### KPIs monitoreados

- **Latencia de actualización**: < 5 segundos (objetivo)
- **Disponibilidad**: ≥ 99.9% (objetivo)
- **Tiempo de respuesta API**: < 200ms (promedio)
- **Conexiones WebSocket**: Activas en tiempo real

## 🔒 Seguridad

### Sistema de roles y permisos

```typescript
// Roles predefinidos
- admin: Acceso completo al sistema
- operator: Gestión de vuelos y mensajes
- viewer: Solo lectura

// Permisos granulares
- flights:read, flights:write, flights:delete
- screens:read, screens:write
- users:read, users:write
- messages:read, messages:write
```

### Uso en controllers

```typescript
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN, UserRole.OPERATOR)
@Permissions('flights:write')
@Post('flights')
createFlight(@Body() dto: CreateFlightDto) {
  // Solo admins y operadores pueden crear vuelos
}
```

## 🐛 Troubleshooting

### Error de conexión a MySQL

```bash
Error: connect ECONNREFUSED 127.0.0.1:3306
```

**Solución:**
1. Verificar que MySQL esté ejecutándose: `mysql -u root -p`
2. Comprobar credenciales en `.env`
3. Verificar que la base de datos existe

### Error de migraciones

```bash
Error: Table 'fids.users' doesn't exist
```

**Solución:**
```bash
npm run migration:run
npm run seed:run
```

### WebSocket no conecta

```bash
Error: WebSocket connection failed
```

**Solución:**
1. Verificar `WS_ALLOWED_ORIGINS` en `.env`
2. Comprobar que el puerto 3000 esté disponible
3. Verificar configuración de CORS

### Traducciones no funcionan

```bash
Warning: Translation provider failed, using fallback
```

**Solución:**
1. Verificar configuración de `TRANSLATION_PROVIDER`
2. Si usas Google/Microsoft, comprobar API keys
3. El provider mock siempre funciona para desarrollo

### Alta latencia en respuestas

**Solución:**
1. Verificar índices de base de datos
2. Monitorear conexiones activas: `SHOW PROCESSLIST;`
3. Optimizar queries con `EXPLAIN`
4. Considerar implementar paginación

## 📝 Scripts Disponibles

```bash
# Desarrollo
npm run start:dev          # Servidor con hot-reload
npm run start:debug        # Servidor con debugger

# Producción
npm run build              # Compilar aplicación
npm run start:prod         # Ejecutar versión compilada

# Base de datos
npm run migration:generate # Generar nueva migración
npm run migration:run      # Ejecutar migraciones
npm run migration:revert   # Revertir última migración
npm run seed:run           # Poblar base de datos

# Calidad de código
npm run format             # Formatear código con Prettier
npm run lint               # Ejecutar ESLint
npm run test               # Tests unitarios
npm run test:e2e           # Tests end-to-end
npm run test:cov           # Reporte de cobertura

# Documentación
npm run swagger:gen        # Generar openapi.json
```

## 👥 Credenciales por Defecto

Después de ejecutar `npm run seed:run`:

```
Admin: admin@fids.com / admin123
Operador: operator@fids.com / operator123
```

## 🚀 Despliegue en Producción

### Variables de entorno importantes

```bash
NODE_ENV=production
JWT_SECRET=<generar-secreto-seguro>
DATABASE_PASSWORD=<password-seguro>
```

### Configuración recomendada para producción

1. **Base de datos**: Usar conexión SSL
2. **Logs**: Configurar winston para logs estructurados
3. **Caché**: Implementar Redis para mejor performance
4. **Balanceador**: Nginx como proxy reverso
5. **Monitoreo**: Integrar con Prometheus/Grafana

## 🤝 Contribución

1. Fork el proyecto
2. Crear feature branch: `git checkout -b feature/nueva-funcionalidad`
3. Commit cambios: `git commit -m 'Agregar nueva funcionalidad'`
4. Push branch: `git push origin feature/nueva-funcionalidad`
5. Crear Pull Request

## 📄 Licencia

Este proyecto está licenciado bajo la Licencia MIT - ver el archivo [LICENSE](LICENSE) para más detalles.

## 🆘 Soporte

Para soporte técnico o preguntas:

- **Email**: soporte@fids.com
- **Issues**: https://github.com/tu-usuario/fids-backend/issues
- **Documentación**: http://localhost:3000/docs

---

**Desarrollado con ❤️ para la industria de la aviación**
