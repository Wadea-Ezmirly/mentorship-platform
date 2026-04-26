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

// Get dashboard data for a mentee
router.get('/:menteeId', async (req, res) => {
  const { menteeId } = req.params;
  try {
    // Get sessions
    const sessions = await pool.query(`
      SELECT s.id, s.type, s.status, s.scheduled_time, u.name AS mentor_name
      FROM sessions s
      JOIN users u ON s.mentor_id = u.id
      WHERE s.mentee_id = $1
      ORDER BY s.scheduled_time DESC
    `, [menteeId]);

    // Get goals
    const goals = await pool.query(`
      SELECT * FROM goals WHERE mentee_id = $1 ORDER BY created_at DESC
    `, [menteeId]);

    // Get reviews written about mentors
    const reviews = await pool.query(`
      SELECT r.rating, r.comment, u.name AS mentor_name, r.created_at
      FROM reviews r
      JOIN users u ON r.mentor_id = u.id
      WHERE r.mentee_id = $1
    `, [menteeId]);

    // Get quiz results
    const quizResults = await pool.query(`
      SELECT * FROM quiz_results WHERE mentee_id = $1 ORDER BY taken_at DESC
    `, [menteeId]);

    res.json({
      sessions: sessions.rows,
      goals: goals.rows,
      reviews: reviews.rows,
      quizResults: quizResults.rows,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add a goal
router.post('/goals', async (req, res) => {
  const { mentee_id, title } = req.body;
  try {
    const result = await pool.query(`
      INSERT INTO goals (mentee_id, title) VALUES ($1, $2) RETURNING *
    `, [mentee_id, title]);
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Update goal status
router.patch('/goals/:id', async (req, res) => {
  const { status } = req.body;
  try {
    const result = await pool.query(`
      UPDATE goals SET status = $1 WHERE id = $2 RETURNING *
    `, [status, req.params.id]);
    res.json(result.rows[0]);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Submit quiz result
router.post('/quiz', async (req, res) => {
  const { mentee_id, score, total } = req.body;
  try {
    const result = await pool.query(`
      INSERT INTO quiz_results (mentee_id, score, total) VALUES ($1, $2, $3) RETURNING *
    `, [mentee_id, score, total]);
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;