const request = require('supertest');
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('../src/routes/auth');

const app = express();
app.use(cors());
app.use(express.json());
app.use('/api/auth', authRoutes);

describe('Auth API', () => {
  test('POST /api/auth/register — should register a new user', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Jest Test User',
      email: `jest_${Date.now()}@test.com`,
      password: '123456',
      role: 'mentee',
    });
    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('id');
    expect(res.body).toHaveProperty('email');
    expect(res.body.role).toBe('mentee');
  });

  test('POST /api/auth/login — should login with correct credentials', async () => {
    const email = `jest_${Date.now()}@test.com`;
    await request(app).post('/api/auth/register').send({
      name: 'Login Test',
      email,
      password: '123456',
      role: 'mentee',
    });

    const res = await request(app).post('/api/auth/login').send({
      email,
      password: '123456',
    });
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('token');
    expect(res.body.user).toHaveProperty('id');
  });

  test('POST /api/auth/login — should fail with wrong password', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'test@test.com',
      password: 'wrongpassword',
    });
    expect(res.statusCode).toBe(401);
    expect(res.body).toHaveProperty('error');
  });
});