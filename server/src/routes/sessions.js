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

// Book a session
router.post('/book', async (req, res) => {
  const { mentee_id, mentor_id, type, scheduled_time } = req.body;
  try {
    const result = await pool.query(`
      INSERT INTO sessions (mentee_id, mentor_id, type, scheduled_time, status)
      VALUES ($1, $2, $3, $4, 'pending')
      RETURNING *
    `, [mentee_id, mentor_id, type, scheduled_time]);

    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Get sessions for a user
router.get('/user/:id', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT s.*, 
        u1.name AS mentee_name, 
        u2.name AS mentor_name
      FROM sessions s
      JOIN users u1 ON s.mentee_id = u1.id
      JOIN users u2 ON s.mentor_id = u2.id
      WHERE s.mentee_id = $1 OR s.mentor_id = $1
      ORDER BY s.scheduled_time DESC
    `, [req.params.id]);

    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update session status
router.patch('/:id/status', async (req, res) => {
  const { status } = req.body;
  try {
    const result = await pool.query(`
      UPDATE sessions SET status = $1 WHERE id = $2 RETURNING *
    `, [status, req.params.id]);

    res.json(result.rows[0]);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;