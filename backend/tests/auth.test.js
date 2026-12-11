const request = require('supertest');
const app = require('../src/app');
const { pool, initDb } = require('../src/config/database');

beforeAll(async () => {
  await initDb();
});

beforeEach(async () => {
  await pool.query('TRUNCATE TABLE bookings, events, users RESTART IDENTITY CASCADE');
});

afterAll(async () => {
  await pool.end();
});

describe('Auth API (/api/auth)', () => {
  describe('POST /api/auth/register', () => {
    it('registers a new user and returns 201 without password hash', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Aditya Satapathy',
        email: 'aditya@example.com',
        password: 'Password123',
      });

      expect(res.statusCode).toBe(201);
      expect(res.body.user).toMatchObject({
        name: 'Aditya Satapathy',
        email: 'aditya@example.com',
        role: 'USER',
      });
      expect(res.body.user.password_hash).toBeUndefined();
      expect(res.body.token).toBeDefined();
    });

    it('rejects duplicate email registration with 409', async () => {
      await request(app).post('/api/auth/register').send({
        name: 'User One',
        email: 'dup@example.com',
        password: 'Password123',
      });

      const res = await request(app).post('/api/auth/register').send({
        name: 'User Two',
        email: 'dup@example.com',
        password: 'Password456',
      });

      expect(res.statusCode).toBe(409);
      expect(res.body.error).toMatch(/already exists/i);
    });

    it('rejects missing required fields or short password with 400', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: '',
        email: 'invalid-email',
        password: '123',
      });

      expect(res.statusCode).toBe(400);
      expect(res.body.error).toBeDefined();
    });
  });

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      await request(app).post('/api/auth/register').send({
        name: 'Login User',
        email: 'login@example.com',
        password: 'Password123',
      });
    });

    it('logs in with valid credentials and returns a JWT token', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'login@example.com',
        password: 'Password123',
      });

      expect(res.statusCode).toBe(200);
      expect(res.body.token).toBeDefined();
      expect(res.body.user.email).toBe('login@example.com');
    });

    it('rejects invalid password with 401', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'login@example.com',
        password: 'WrongPassword',
      });

      expect(res.statusCode).toBe(401);
      expect(res.body.error).toMatch(/invalid credentials/i);
    });
  });
});
