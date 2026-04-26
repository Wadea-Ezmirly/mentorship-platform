const express = require('express');
const router = express.Router();
const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});

// Search & filter mentors
router.get('/search', async (req, res) => {
  const { specialty, minRating, maxPrice } = req.query;

  try {
    let query = `
      SELECT u.id, u.name, u.email, m.specialty, m.rating, m.is_verified, m.hourly_rate
      FROM users u
      JOIN mentor_profiles m ON u.id = m.user_id
      WHERE u.role = 'mentor' AND m.is_verified = true
    `;
    const params = [];

    if (specialty) {
      params.push(`%${specialty}%`);
      query += ` AND m.specialty ILIKE $${params.length}`;
    }
    if (minRating) {
      params.push(parseFloat(minRating));
      query += ` AND m.rating >= $${params.length}`;
    }
    if (maxPrice) {
      params.push(parseFloat(maxPrice));
      query += ` AND m.hourly_rate <= $${params.length}`;
    }

    query += ' ORDER BY m.rating DESC';

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get single mentor profile
router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT u.id, u.name, u.email, m.specialty, m.rating, m.is_verified, m.hourly_rate, m.bio, m.success_count
      FROM users u
      JOIN mentor_profiles m ON u.id = m.user_id
      WHERE u.id = $1
    `, [req.params.id]);

    if (!result.rows[0]) return res.status(404).json({ error: 'Mentor not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;