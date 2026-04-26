const request = require('supertest');
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const sessionRoutes = require('../src/routes/sessions');

const app = express();
app.use(cors());
app.use(express.json());
app.use('/api/sessions', sessionRoutes);

describe('Sessions API', () => {
  test('POST /api/sessions/book — should create a new session', async () => {
    const res = await request(app).post('/api/sessions/book').send({
      mentee_id: '42c6e959-6d3a-40c8-a558-02b1944105b8',
      mentor_id: '0096c4b4-7b20-4886-916c-9df9653b1744',
      type: '60min',
      scheduled_time: '2026-06-01T10:00:00',
    });
    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('id');
    expect(res.body.status).toBe('pending');
  });

  test('POST /api/sessions/book — should fail with invalid type', async () => {
    const res = await request(app).post('/api/sessions/book').send({
      mentee_id: '42c6e959-6d3a-40c8-a558-02b1944105b8',
      mentor_id: '0096c4b4-7b20-4886-916c-9df9653b1744',
      type: 'invalid',
      scheduled_time: '2026-06-01T10:00:00',
    });
    expect(res.statusCode).toBe(400);
  });

  test('GET /api/sessions/user/:id — should return sessions for a user', async () => {
    const res = await request(app).get('/api/sessions/user/42c6e959-6d3a-40c8-a558-02b1944105b8');
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
  });
});

afterAll(async () => {
  await new Promise((resolve) => setTimeout(resolve, 500));
});