require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');

const app = express();
app.use(cors());
app.use(express.json());

const port = process.env.PORT || 3000;

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 5,
});

app.get('/', (_req, res) => {
  res.json({ mensaje: 'API Sapiens (TB2) operativa' });
});

app.get('/libros', async (_req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM Libros');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/libros/:id', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM Libros WHERE ID_Libro = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: 'Libro no encontrado' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/libros', async (req, res) => {
  try {
    const { ISBN, Titulo, Editorial, Anio_Publicacion, Precio, Stock, ID_Categoria, ID_Autor } = req.body;
    const [result] = await pool.query(
      `INSERT INTO Libros (ISBN, Titulo, Editorial, Anio_Publicacion, Precio, Stock, ID_Categoria, ID_Autor)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [ISBN, Titulo, Editorial, Anio_Publicacion, Precio, Stock ?? 0, ID_Categoria ?? null, ID_Autor ?? null]
    );
    res.status(201).json({ ID_Libro: result.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/libros/:id', async (req, res) => {
  try {
    const { Titulo, Editorial, Precio, Stock } = req.body;
    await pool.query(
      `UPDATE Libros SET Titulo = COALESCE(?, Titulo), Editorial = COALESCE(?, Editorial),
       Precio = COALESCE(?, Precio), Stock = COALESCE(?, Stock) WHERE ID_Libro = ?`,
      [Titulo, Editorial, Precio, Stock, req.params.id]
    );
    res.json({ mensaje: 'Libro actualizado' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/libros/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM Libros WHERE ID_Libro = ?', [req.params.id]);
    res.json({ mensaje: 'Libro eliminado' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/categorias', async (_req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM Categorias');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/autores', async (_req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM Autores');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/revistas', async (_req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM Revistas');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(port, () => {
  console.log(`API Sapiens (TB2) corriendo en puerto ${port}`);
});
