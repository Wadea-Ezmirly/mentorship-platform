const request = require('supertest');
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const mentorRoutes = require('../src/routes/mentors');

const app = express();
app.use(cors());
app.use(express.json());
app.use('/api/mentors', mentorRoutes);

describe('Mentors API', () => {
  test('GET /api/mentors/search — should return verified mentors', async () => {
    const res = await request(app).get('/api/mentors/search');
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  test('GET /api/mentors/search?specialty=Interview — should filter by specialty', async () => {
    const res = await request(app).get('/api/mentors/search?specialty=Interview');
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
  });

  test('GET /api/mentors/:id — should return a mentor profile', async () => {
    const res = await request(app).get('/api/mentors/0096c4b4-7b20-4886-916c-9df9653b1744');
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('name');
    expect(res.body).toHaveProperty('specialty');
  });

  test('GET /api/mentors/:id — should return 404 for unknown mentor', async () => {
    const res = await request(app).get('/api/mentors/00000000-0000-0000-0000-000000000000');
    expect(res.statusCode).toBe(404);
  });
});

afterAll(async () => {
  await new Promise((resolve) => setTimeout(resolve, 500));
});