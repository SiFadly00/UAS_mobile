import 'dotenv/config';
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from './db.js';

const secret = process.env.JWT_SECRET;
if (!secret || secret.length < 32) {
  throw new Error('JWT_SECRET harus diisi minimal 32 karakter.');
}

const router = Router();

function publicUser(user) {
  return { id: user.id, name: user.name, email: user.email };
}

function authenticate(req, res, next, optional) {
  const authorization = req.get('authorization');
  const match = authorization?.match(/^Bearer\s+(.+)$/i);
  if (!match) {
    if (optional) {
      req.userId = null;
      return next();
    }
    return res.status(401).json({ message: 'Token autentikasi diperlukan.' });
  }

  try {
    const payload = jwt.verify(match[1], secret, { algorithms: ['HS256'] });
    if (typeof payload !== 'object' || typeof payload.sub !== 'string') {
      return res.status(401).json({ message: 'Token tidak valid.' });
    }
    const userId = Number(payload.sub);
    if (!Number.isSafeInteger(userId) || userId < 1) {
      return res.status(401).json({ message: 'Token tidak valid.' });
    }
    req.userId = userId;
    return next();
  } catch {
    return res.status(401).json({ message: 'Token tidak valid atau kedaluwarsa.' });
  }
}

export function requireAuth(req, res, next) {
  return authenticate(req, res, next, false);
}

export function optionalAuth(req, res, next) {
  return authenticate(req, res, next, true);
}

router.post('/register', async (req, res) => {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const email = typeof req.body?.email === 'string'
    ? req.body.email.trim().toLowerCase()
    : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!name || name.length > 100) {
    return res.status(400).json({ message: 'Nama wajib diisi (maksimal 100 karakter).' });
  }
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ message: 'Format email tidak valid.' });
  }
  if (password.length < 8 || Buffer.byteLength(password, 'utf8') > 72) {
    return res.status(400).json({ message: 'Password harus 8 karakter atau lebih dan maksimal 72 byte UTF-8.' });
  }

  const passwordHash = await bcrypt.hash(password, 12);
  try {
    const [result] = await pool.execute(
      'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)',
      [name, email, passwordHash],
    );
    return res.status(201).json({
      user: publicUser({ id: result.insertId, name, email }),
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Email sudah terdaftar.' });
    }
    throw error;
  }
});

router.post('/login', async (req, res) => {
  const email = typeof req.body?.email === 'string'
    ? req.body.email.trim().toLowerCase()
    : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (!email || !password) {
    return res.status(400).json({ message: 'Email dan password wajib diisi.' });
  }

  const [rows] = await pool.execute(
    'SELECT id, name, email, password_hash FROM users WHERE email = ? LIMIT 1',
    [email],
  );
  const user = rows[0];
  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    return res.status(401).json({ message: 'Email atau password salah.' });
  }

  const token = jwt.sign({ sub: String(user.id) }, secret, {
    algorithm: 'HS256',
    expiresIn: '1h',
  });
  return res.json({ token, user: publicUser(user) });
});

router.get('/me', requireAuth, async (req, res) => {
  const [rows] = await pool.execute(
    'SELECT id, name, email FROM users WHERE id = ? LIMIT 1',
    [req.userId],
  );
  if (!rows[0]) {
    return res.status(401).json({ message: 'Sesi pengguna tidak lagi valid.' });
  }
  return res.json({ user: publicUser(rows[0]) });
});

export default router;
