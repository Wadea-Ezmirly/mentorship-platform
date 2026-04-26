const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const mentorRoutes = require('./routes/mentors');
const sessionRoutes = require('./routes/sessions');
const paymentRoutes = require('./routes/payments');
const dashboardRoutes = require('./routes/dashboard');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: 'http://localhost:3000',
    methods: ['GET', 'POST'],
  },
});

app.use(cors({ origin: 'http://localhost:3000' }));
app.use(express.json());

app.get('/', (req, res) => res.json({ message: 'Mentorship API running' }));
app.get('/test', (req, res) => res.json({ message: 'test works' }));

app.use('/api/auth', authRoutes);
app.use('/api/mentors', mentorRoutes);
app.use('/api/sessions', sessionRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Socket.io - Live Session Logic
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // Join a session room
  socket.on('join-session', (sessionId) => {
    socket.join(sessionId);
    console.log(`User ${socket.id} joined session ${sessionId}`);
    socket.to(sessionId).emit('user-joined', socket.id);
  });

  // Handle chat messages
  socket.on('send-message', ({ sessionId, message, sender }) => {
    io.to(sessionId).emit('receive-message', { message, sender, time: new Date() });
  });

  // Handle WebRTC signaling
  socket.on('offer', ({ sessionId, offer }) => {
    socket.to(sessionId).emit('offer', { offer, from: socket.id });
  });

  socket.on('answer', ({ sessionId, answer }) => {
    socket.to(sessionId).emit('answer', { answer, from: socket.id });
  });

  socket.on('ice-candidate', ({ sessionId, candidate }) => {
    socket.to(sessionId).emit('ice-candidate', { candidate, from: socket.id });
  });

  // Fail-safe: detect disconnection
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
    io.emit('user-disconnected', socket.id);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));