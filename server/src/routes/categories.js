import { Router } from 'express';
import { pool } from '../db.js';
import { auth } from '../middleware/auth.js';

const router = Router();
router.use(auth);

router.get('/', async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      'SELECT id, name, type FROM categories WHERE user_id = $1 ORDER BY type, name',
      [req.userId]
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const name = String(req.body.name || '').trim();
    const type = req.body.type;

    if (!name || name.length > 50) {
      return res.status(400).json({ message: 'Название: от 1 до 50 символов' });
    }
    if (!['income', 'expense'].includes(type)) {
      return res.status(400).json({ message: 'Тип должен быть income или expense' });
    }

    const { rows } = await pool.query(
      `INSERT INTO categories (user_id, name, type) VALUES ($1, $2, $3)
       ON CONFLICT (user_id, name, type) DO NOTHING
       RETURNING id, name, type`,
      [req.userId, name, type]
    );
    if (!rows[0]) {
      return res.status(409).json({ message: 'Такая категория уже существует' });
    }
    res.status(201).json(rows[0]);
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const used = await pool.query(
      'SELECT 1 FROM transactions WHERE category_id = $1 AND user_id = $2 LIMIT 1',
      [id, req.userId]
    );
    if (used.rowCount > 0) {
      return res.status(409).json({ message: 'Нельзя удалить категорию, в которой есть операции' });
    }

    const result = await pool.query(
      'DELETE FROM categories WHERE id = $1 AND user_id = $2',
      [id, req.userId]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ message: 'Категория не найдена' });
    }
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

export default router;
