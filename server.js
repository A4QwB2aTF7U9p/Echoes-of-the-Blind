require('dotenv').config();
const express = require('express');
const { Pool } = require('pg');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Configuración de base de datos
const isProduction = process.env.NODE_ENV === 'production';
const pool = process.env.DATABASE_URL ? new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: isProduction ? { rejectUnauthorized: false } : false
}) : null;

// Inicialización automática de BD
async function initDatabase() {
  if (!pool) {
    console.warn('⚠️ No DATABASE_URL encontrada. Funcionando en modo simulación local.');
    return;
  }
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS scores (
        id SERIAL PRIMARY KEY,
        username VARCHAR(50),
        score INT,
        steps INT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE TABLE IF NOT EXISTS profiles (
        user_id VARCHAR(100 PRIMARY KEY),
        high_contrast BOOLEAN,
        screen_reader_mode BOOLEAN,
        master_volume FLOAT,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log('✅ Base de datos inicializada correctamente.');
  } catch (err) {
    console.error('❌ Error inicializando BD:', err);
  }
}

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Endpoints
app.get('/api/scores', async (req, res) => {
  if (!pool) return res.json([]);
  try {
    const { rows } = await pool.query('SELECT * FROM scores ORDER BY score DESC LIMIT 10');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/scores', async (req, res) => {
  if (!pool) return res.status(201).json({ message: 'Simulated save' });
  const { username, score, steps } = req.body;
  try {
    await pool.query('INSERT INTO scores (username, score, steps) VALUES ($1, $2, $3)', [username, score, steps]);
    res.status(201).json({ message: 'Score saved' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/settings', async (req, res) => {
  if (!pool) return res.status(200).json({ message: 'Simulated settings save' });
  const { user_id, high_contrast, screen_reader_mode, master_volume } = req.body;
  try {
    await pool.query(`
      INSERT INTO profiles (user_id, high_contrast, screen_reader_mode, master_volume, updated_at)
      VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP)
      ON CONFLICT (user_id) DO UPDATE SET
        high_contrast = EXCLUDED.high_contrast,
        screen_reader_mode = EXCLUDED.screen_reader_mode,
        master_volume = EXCLUDED.master_volume,
        updated_at = CURRENT_TIMESTAMP
    `, [user_id, high_contrast, screen_reader_mode, master_volume]);
    res.status(200).json({ message: 'Settings saved' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

initDatabase().then(() => {
  app.listen(PORT, () => console.log(`🚀 Servidor en http://localhost:${PORT}`));
});
