import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from './../src/app.module';

describe('AppController (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('/health (GET)', () => {
    return request(app.getHttpServer())
      .get('/health')
      .expect(200);
  });

  it('/health/liveness (GET)', () => {
    return request(app.getHttpServer())
      .get('/health/liveness')
      .expect(200)
      .expect((res) => {
        expect(res.body.status).toBe('ok');
        expect(res.body.timestamp).toBeDefined();
      });
  });

  describe('Authentication', () => {
    it('/auth/login (POST) - should reject invalid credentials', () => {
      return request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: 'invalid@test.com',
          password: 'wrongpassword',
        })
        .expect(401);
    });

    it('/auth/me (GET) - should require authentication', () => {
      return request(app.getHttpServer())
        .get('/auth/me')
        .expect(401);
    });
  });

  describe('Flights', () => {
    it('/flights (GET) - should return flights list', () => {
      return request(app.getHttpServer())
        .get('/flights')
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBe(true);
        });
    });

    it('/flights?mode=departures (GET) - should filter by mode', () => {
      return request(app.getHttpServer())
        .get('/flights?mode=departures')
        .expect(200);
    });
  });

  describe('Screens', () => {
    it('/screens/public (GET) - should require screenId parameter', () => {
      return request(app.getHttpServer())
        .get('/screens/public')
        .expect(400);
    });

    it('/screens (GET) - should return screens list', () => {
      return request(app.getHttpServer())
        .get('/screens')
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBe(true);
        });
    });
  });
});
