const express = require('express');
const router = express.Router();
const db = require('../db');

// ─── GET /games — Ambil semua data ───────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM games ORDER BY id DESC');
    res.json({
      status: 'success',
      message: 'Data retrieved successfully',
      data: rows,
    });
  } catch (err) {
    res.status(500).json({
      status: 'error',
      message: err.message,
    });
  }
});

// ─── GET /games/:id — Ambil satu data ────────────────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM games WHERE id = ?', [req.params.id]);

    if (rows.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Game not found',
      });
    }

    res.json({
      status: 'success',
      message: 'Data retrieved successfully',
      data: rows[0],
    });
  } catch (err) {
    res.status(500).json({
      status: 'error',
      message: err.message,
    });
  }
});

// ─── POST /games — Tambah data ───────────────────────────────────────────────
router.post('/', async (req, res) => {
  const { title, genre, developer, price, rating, description } = req.body;

  if (!title || !genre || !developer || price === undefined) {
    return res.status(400).json({
      status: 'error',
      message: 'Field title, genre, developer, dan price wajib diisi',
    });
  }

  try {
    const [result] = await db.query(
      `INSERT INTO games (title, genre, developer, price, rating, description)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [title, genre, developer, price, rating ?? null, description ?? null]
    );

    const [newGame] = await db.query('SELECT * FROM games WHERE id = ?', [result.insertId]);

    res.status(201).json({
      status: 'success',
      message: 'Data created successfully',
      data: newGame[0],
    });
  } catch (err) {
    res.status(500).json({
      status: 'error',
      message: err.message,
    });
  }
});

// ─── PUT /games/:id — Update data ────────────────────────────────────────────
router.put('/:id', async (req, res) => {
  const { title, genre, developer, price, rating, description } = req.body;

  try {
    const [existing] = await db.query('SELECT * FROM games WHERE id = ?', [req.params.id]);

    if (existing.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Game not found',
      });
    }

    const current = existing[0];

    await db.query(
      `UPDATE games
       SET title = ?, genre = ?, developer = ?, price = ?, rating = ?, description = ?
       WHERE id = ?`,
      [
        title ?? current.title,
        genre ?? current.genre,
        developer ?? current.developer,
        price ?? current.price,
        rating ?? current.rating,
        description ?? current.description,
        req.params.id,
      ]
    );

    const [updated] = await db.query('SELECT * FROM games WHERE id = ?', [req.params.id]);

    res.json({
      status: 'success',
      message: 'Data updated successfully',
      data: updated[0],
    });
  } catch (err) {
    res.status(500).json({
      status: 'error',
      message: err.message,
    });
  }
});

// ─── DELETE /games/:id — Hapus data ──────────────────────────────────────────
router.delete('/:id', async (req, res) => {
  try {
    const [existing] = await db.query('SELECT * FROM games WHERE id = ?', [req.params.id]);

    if (existing.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Game not found',
      });
    }

    await db.query('DELETE FROM games WHERE id = ?', [req.params.id]);

    res.json({
      status: 'success',
      message: 'Data deleted successfully',
    });
  } catch (err) {
    res.status(500).json({
      status: 'error',
      message: err.message,
    });
  }
});

module.exports = router;
