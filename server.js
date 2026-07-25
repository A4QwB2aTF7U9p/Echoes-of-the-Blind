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

// Memoria local como fallback
let memoryDb = { subjects: [], tasks: [], flashcards: [] };

async function initDatabase() {
  if (!pool) {
    console.warn('⚠️ Sin DATABASE_URL. Funcionando en memoria local.');
    return;
  }
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS subjects (id SERIAL PRIMARY KEY, name VARCHAR(100), color VARCHAR(20));
      CREATE TABLE IF NOT EXISTS tasks (id SERIAL PRIMARY KEY, subject_id INT, title VARCHAR(200), type VARCHAR(50), due_date DATE, status VARCHAR(20) DEFAULT 'pendiente', target_grade FLOAT);
      CREATE TABLE IF NOT EXISTS flashcards (id SERIAL PRIMARY KEY, subject_id INT, question TEXT, answer TEXT, difficulty VARCHAR(20) DEFAULT 'nuevo');
      CREATE TABLE IF NOT EXISTS schedules (
        id SERIAL PRIMARY KEY,
        subject_id INT REFERENCES subjects(id) ON DELETE CASCADE,
        day_of_week VARCHAR(20),
        start_time TIME,
        end_time TIME,
        classroom VARCHAR(50),
        professor VARCHAR(100),
        virtual_link TEXT
      );
    `);
    console.log('✅ Base de datos inicializada.');
  } catch (err) {
    console.error('❌ Error inicializando BD:', err);
  }
}

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// API Endpoints
const getDb = async (table) => {
  if (pool) {
    const { rows } = await pool.query(`SELECT * FROM ${table}`);
    return rows;
  }
  return memoryDb[table];
};

app.get('/api/:table', async (req, res) => {
  try {
    const data = await getDb(req.params.table);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/:table', async (req, res) => {
  const table = req.params.table;
  const data = req.body;
  if (pool) {
    const keys = Object.keys(data).join(', ');
    const values = Object.values(data);
    const placeholders = values.map((_, i) => `$${i + 1}`).join(', ');
    await pool.query(`INSERT INTO ${table} (${keys}) VALUES (${placeholders})`, values);
  } else {
    data.id = memoryDb[table].length + 1;
    memoryDb[table].push(data);
  }
  res.status(201).json({ message: 'Saved' });
});

app.delete('/api/:table/:id', async (req, res) => {
  const { table, id } = req.params;
  if (pool) {
    await pool.query(`DELETE FROM ${table} WHERE id = $1`, [id]);
  } else {
    memoryDb[table] = memoryDb[table].filter(item => item.id != id);
  }
  res.status(200).json({ message: 'Deleted' });
});

app.post('/api/schedules/import', async (req, res) => {
  const schedules = req.body;
  if (!Array.isArray(schedules)) return res.status(400).json({ error: 'Invalid data format' });
  
  if (pool) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      for (const s of schedules) {
        await client.query(
          'INSERT INTO schedules (subject_id, day_of_week, start_time, end_time, classroom, professor, virtual_link) VALUES ($1, $2, $3, $4, $5, $6, $7)',
          [s.subject_id, s.day_of_week, s.start_time, s.end_time, s.classroom, s.professor, s.virtual_link]
        );
      }
      await client.query('COMMIT');
      res.status(201).json({ message: 'Imported successfully' });
    } catch (e) {
      await client.query('ROLLBACK');
      res.status(500).json({ error: e.message });
    } finally {
      client.release();
    }
  } else {
    // Memory fallback
    schedules.forEach(s => memoryDb.schedules.push({ ...s, id: memoryDb.schedules.length + 1 }));
    res.status(201).json({ message: 'Imported successfully' });
  }
});

initDatabase().then(() => {
  app.listen(PORT, () => console.log(`🚀 Servidor en http://localhost:${PORT}`));
});
