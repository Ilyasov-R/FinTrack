import { Router } from 'express';
import bcrypt from 'bcrypt';
import { pool } from '../db.js';
import { auth, signToken } from '../middleware/auth.js';

const router = Router();

const DEFAULT_CATEGORIES = [
  ['Зарплата', 'income'],
  ['Подработка', 'income'],
  ['Подарки', 'income'],
  ['Продукты', 'expense'],
  ['Транспорт', 'expense'],
  ['Жильё', 'expense'],
  ['Развлечения', 'expense'],
  ['Здоровье', 'expense'],
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

router.post('/register', async (req, res, next) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');

  if (!EMAIL_RE.test(email)) {
    return res.status(400).json({ message: 'Некорректный email' });
  }
  if (password.length < 6) {
    return res.status(400).json({ message: 'Пароль — минимум 6 символов' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const exists = await client.query('SELECT 1 FROM users WHERE email = $1', [email]);
    if (exists.rowCount > 0) {
      await client.query('ROLLBACK');
      return res.status(409).json({ message: 'Пользователь с таким email уже есть' });
    }

    const hash = await bcrypt.hash(password, 10);
    const { rows } = await client.query(
      'INSERT INTO users (email, password_hash) VALUES ($1, $2) RETURNING id, email',
      [email, hash]
    );
    const user = rows[0];

    for (const [name, type] of DEFAULT_CATEGORIES) {
      await client.query(
        'INSERT INTO categories (user_id, name, type) VALUES ($1, $2, $3)',
        [user.id, name, type]
      );
    }

    await client.query('COMMIT');
    res.status(201).json({ user, token: signToken(user) });
  } catch (err) {
    await client.query('ROLLBACK');
    next(err);
  } finally {
    client.release();
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    const { rows } = await pool.query(
      'SELECT id, email, password_hash FROM users WHERE email = $1',
      [email]
    );
    const row = rows[0];
    const ok = row && (await bcrypt.compare(password, row.password_hash));

    if (!ok) {
      return res.status(401).json({ message: 'Неверный email или пароль' });
    }

    const user = { id: row.id, email: row.email };
    res.json({ user, token: signToken(user) });
  } catch (err) {
    next(err);
  }
});

router.get('/me', auth, async (req, res, next) => {
  try {
    const { rows } = await pool.query('SELECT id, email FROM users WHERE id = $1', [req.userId]);
    if (!rows[0]) return res.status(401).json({ message: 'Пользователь не найден' });
    res.json({ user: rows[0] });
  } catch (err) {
    next(err);
  }
});

export default router;
