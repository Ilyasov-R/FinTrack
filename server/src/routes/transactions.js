import { Router } from 'express';
import { pool } from '../db.js';
import { auth } from '../middleware/auth.js';

const router = Router();
router.use(auth);

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const SELECT_TX = `
  SELECT t.id, t.type, t.amount, t.note, t.date,
         t.category_id AS "categoryId", c.name AS "categoryName"
  FROM transactions t
  JOIN categories c ON c.id = t.category_id
`;

// Проверка тела запроса + что категория принадлежит пользователю и совпадает по типу
async function validateBody(body, userId) {
  const type = body.type;
  const amount = Number(body.amount);
  const note = String(body.note || '').trim().slice(0, 255);
  const date = String(body.date || '');
  const categoryId = Number(body.categoryId);

  if (!['income', 'expense'].includes(type)) return { error: 'Некорректный тип операции' };
  if (!Number.isFinite(amount) || amount <= 0 || amount > 1e9) return { error: 'Сумма должна быть больше 0' };
  if (!DATE_RE.test(date) || Number.isNaN(Date.parse(date))) return { error: 'Некорректная дата' };
  if (!Number.isInteger(categoryId)) return { error: 'Выберите категорию' };

  const cat = await pool.query(
    'SELECT type FROM categories WHERE id = $1 AND user_id = $2',
    [categoryId, userId]
  );
  if (!cat.rows[0]) return { error: 'Категория не найдена' };
  if (cat.rows[0].type !== type) return { error: 'Тип категории не совпадает с типом операции' };

  return { value: { type, amount: Math.round(amount * 100) / 100, note, date, categoryId } };
}

// GET /api/transactions?type=&categoryId=&from=&to=&search=&page=&limit=
router.get('/', async (req, res, next) => {
  try {
    const { type, categoryId, from, to, search } = req.query;
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));

    const where = ['t.user_id = $1'];
    const params = [req.userId];
    const add = (sql, value) => {
      params.push(value);
      where.push(sql.replace('?', `$${params.length}`));
    };

    if (['income', 'expense'].includes(type)) add('t.type = ?', type);
    if (categoryId) add('t.category_id = ?', Number(categoryId));
    if (from && DATE_RE.test(from)) add('t.date >= ?', from);
    if (to && DATE_RE.test(to)) add('t.date <= ?', to);
    if (search) add('t.note ILIKE ?', `%${String(search).trim()}%`);

    const whereSql = where.join(' AND ');

    const totalRes = await pool.query(
      `SELECT COUNT(*)::int AS total FROM transactions t WHERE ${whereSql}`,
      params
    );
    const total = totalRes.rows[0].total;

    const listParams = [...params, limit, (page - 1) * limit];
    const { rows } = await pool.query(
      `${SELECT_TX}
       WHERE ${whereSql}
       ORDER BY t.date DESC, t.id DESC
       LIMIT $${listParams.length - 1} OFFSET $${listParams.length}`,
      listParams
    );

    res.json({ items: rows, total, page, pages: Math.max(1, Math.ceil(total / limit)) });
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { error, value } = await validateBody(req.body, req.userId);
    if (error) return res.status(400).json({ message: error });

    const inserted = await pool.query(
      `INSERT INTO transactions (user_id, category_id, type, amount, note, date)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
      [req.userId, value.categoryId, value.type, value.amount, value.note, value.date]
    );
    const { rows } = await pool.query(`${SELECT_TX} WHERE t.id = $1`, [inserted.rows[0].id]);
    res.status(201).json(rows[0]);
  } catch (err) {
    next(err);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const { error, value } = await validateBody(req.body, req.userId);
    if (error) return res.status(400).json({ message: error });

    const result = await pool.query(
      `UPDATE transactions
       SET category_id = $1, type = $2, amount = $3, note = $4, date = $5
       WHERE id = $6 AND user_id = $7`,
      [value.categoryId, value.type, value.amount, value.note, value.date, id, req.userId]
    );
    if (result.rowCount === 0) return res.status(404).json({ message: 'Операция не найдена' });

    const { rows } = await pool.query(`${SELECT_TX} WHERE t.id = $1`, [id]);
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const result = await pool.query(
      'DELETE FROM transactions WHERE id = $1 AND user_id = $2',
      [Number(req.params.id), req.userId]
    );
    if (result.rowCount === 0) return res.status(404).json({ message: 'Операция не найдена' });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

export default router;
