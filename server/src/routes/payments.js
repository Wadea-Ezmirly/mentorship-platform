const express = require('express');
const router = express.Router();
const { Pool } = require('pg');

const { Client, Environment, OrdersController } = require('@paypal/paypal-server-sdk');

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});

const paypalClient = new Client({
  clientCredentialsAuthCredentials: {
    oAuthClientId: process.env.PAYPAL_CLIENT_ID,
    oAuthClientSecret: process.env.PAYPAL_SECRET,
  },
  environment: Environment.Sandbox,
});

const ordersController = new OrdersController(paypalClient);

// Create a PayPal order
router.post('/create-order', async (req, res) => {
  const { session_id, amount } = req.body;
  try {
    const order = await ordersController.createOrder({
      body: {
        intent: 'CAPTURE',
        purchaseUnits: [{
          amount: {
            currencyCode: 'USD',
            value: amount.toString(),
          },
        }],
      },
    });

    // Save payment record in DB
    await pool.query(`
      INSERT INTO payments (session_id, amount, commission_rate, status, transaction_ref)
      VALUES ($1, $2, 0.15, 'pending', $3)
    `, [session_id, amount, order.result.id]);

    res.json({ orderID: order.result.id });
  } catch (err) {
    res.status(500).json({ error: err.message, details: JSON.stringify(err) });
  }
});

// Capture payment after user approves
router.post('/capture-order', async (req, res) => {
  const { orderID, session_id } = req.body;
  try {
    const capture = await ordersController.captureOrder({
      id: orderID,
    });

    // Update payment status in DB
    await pool.query(`
      UPDATE payments SET status = 'completed' WHERE transaction_ref = $1
    `, [orderID]);

    // Update session status to confirmed
    await pool.query(`
      UPDATE sessions SET status = 'confirmed' WHERE id = $1
    `, [session_id]);

    res.json({ status: 'Payment successful', capture: capture.result });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;