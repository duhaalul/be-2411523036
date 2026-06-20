const express = require('express');
const cors = require('cors');
require('dotenv').config();

const db = require('./db');
const gamesRouter = require('./routes/games');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({ origin: '*', methods: ['GET','POST','PUT','DELETE','OPTIONS'], allowedHeaders: ['Content-Type','Authorization'] }));
app.use(express.json());

// ─── Health Check ────────────────────────────────────────────────────────────
app.get('/health', async (req, res) => {
  let dbStatus = 'disconnected';

  try {
    const conn = await db.getConnection();
    await conn.ping();
    conn.release();
    dbStatus = 'connected';
  } catch (err) {
    dbStatus = 'disconnected';
  }

  const status = dbStatus === 'connected' ? 'success' : 'error';
  const message =
    dbStatus === 'connected'
      ? 'Backend is running'
      : 'Backend is running, but database is not connected';

  res.status(dbStatus === 'connected' ? 200 : 500).json({
    status,
    message,
    database: dbStatus,
    student: {
      name: process.env.STUDENT_NAME || 'Duha Alul Bariq',
      nim: process.env.STUDENT_NIM || '2411523036',
    },
  });
});

// ─── Schema ──────────────────────────────────────────────────────────────────
app.get('/schema', (req, res) => {
  res.json({
    student: {
      name: process.env.STUDENT_NAME || 'Duha Alul Bariq',
      nim: process.env.STUDENT_NIM || '2411523036',
    },
    resource: {
      name: 'games',
      label: 'Koleksi Game',
      description: 'Aplikasi untuk mengelola koleksi game seperti Steam',
    },
    fields: [
      {
        name: 'title',
        label: 'Judul Game',
        type: 'text',
        required: true,
        showInTable: true,
      },
      {
        name: 'genre',
        label: 'Genre',
        type: 'text',
        required: true,
        showInTable: true,
      },
      {
        name: 'developer',
        label: 'Developer',
        type: 'text',
        required: true,
        showInTable: true,
      },
      {
        name: 'price',
        label: 'Harga (USD)',
        type: 'number',
        required: true,
        showInTable: true,
      },
      {
        name: 'rating',
        label: 'Rating (0-10)',
        type: 'number',
        required: false,
        showInTable: true,
      },
      {
        name: 'description',
        label: 'Deskripsi',
        type: 'text',
        required: false,
        showInTable: false,
      },
    ],
    endpoints: {
      list: '/games',
      detail: '/games/{id}',
      create: '/games',
      update: '/games/{id}',
      delete: '/games/{id}',
    },
  });
});

// ─── Routes ──────────────────────────────────────────────────────────────────
app.get('/', (req, res) => { res.json({ status: 'success', message: 'Backend is running' }); });
app.use('/games', gamesRouter);

// ─── Start Server ─────────────────────────────────────────────────────────────
app.listen(PORT, async () => {
  console.log(`Server running on port ${PORT}`);

  // Auto-create table on startup
  try {
    const conn = await db.getConnection();
    await conn.query(`
      CREATE TABLE IF NOT EXISTS games (
        id          INT AUTO_INCREMENT PRIMARY KEY,
        title       VARCHAR(255) NOT NULL,
        genre       VARCHAR(100) NOT NULL,
        developer   VARCHAR(150) NOT NULL,
        price       DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
        rating      DECIMAL(3, 1),
        description TEXT,
        created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    conn.release();
    console.log('Table "games" is ready.');
  } catch (err) {
    console.error('Failed to create table:', err.message);
  }
});
