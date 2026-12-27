import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import pool from './db.js';
import authRouter from './auth.js';
import recipesRouter from './recipes.js';

const app = express();
const port = Number(process.env.PORT || 3000);

app.use(cors());
app.use(express.json({ limit: '64kb' }));

app.get('/health', async (_req, res) => {
  await pool.execute('SELECT 1');
  return res.json({ status: 'ok' });
});
app.use('/api/auth', authRouter);
app.use('/api/recipes', recipesRouter);
app.use((req, res) => res.status(404).json({ message: `Rute tidak ditemukan: ${req.method} ${req.path}` }));
app.use((error, _req, res, _next) => {
  console.error(error);
  if (error.name === 'MulterError') {
    const status = error.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
    return res.status(status).json({
      message: status === 413 ? 'Ukuran file video maksimal 50 MB.' : 'Format unggahan tidak valid.',
    });
  }
  if (Number.isInteger(error.status) && error.status >= 400 && error.status < 500) {
    return res.status(error.status).json({ message: error.message });
  }
  if (error instanceof SyntaxError && 'body' in error) {
    return res.status(400).json({ message: 'JSON request tidak valid.' });
  }
  return res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
});

app.listen(port, '0.0.0.0', () => {
  console.log(`Resep API berjalan di http://0.0.0.0:${port}`);
});
