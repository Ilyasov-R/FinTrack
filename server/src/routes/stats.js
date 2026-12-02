import { Router } from 'express';
import { pool } from '../db.js';
import { auth } from '../middleware/auth.js';

const router = Router();
router.use(auth);

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

// Диапазон дат из query; если не передан — не ограничиваем
function dateRange(query, startIndex) {
  const parts = [];
  const params = [];
  if (query.from && DATE_RE.test(query.from)) {
    params.push(query.from);
    parts.push(`AND date >= $${startIndex + params.length - 1}`);
  }
  if (query.to && DATE_RE.test(query.to)) {
    params.push(query.to);
    parts.push(`AND date <= $${startIndex + params.length - 1}`);
  }
  return { sql: parts.join(' '), params };
}

// GET /api/stats/summary?from=&to=  -> { income, expense, balance }
router.get('/summary', async (req, res, next) => {
  try {
    const range = dateRange(req.query, 2);
    const { rows } = await pool.query(
      `SELECT
         COALESCE(SUM(amount) FILTER (WHERE type = 'income'), 0)  AS income,
         COALESCE(SUM(amount) FILTER (WHERE type = 'expense'), 0) AS expense
       FROM transactions
       WHERE user_id = $1 ${range.sql}`,
      [req.userId, ...range.params]
    );
    const { income, expense } = rows[0];
    res.json({ income, expense, balance: Math.round((income - expense) * 100) / 100 });
  } catch (err) {
    next(err);
  }
});

// GET /api/stats/by-category?type=expense&from=&to=  -> [{ name, total }]
router.get('/by-category', async (req, res, next) => {
  try {
    const type = req.query.type === 'income' ? 'income' : 'expense';
    const range = dateRange(req.query, 3);
    const { rows } = await pool.query(
      `SELECT c.name, SUM(t.amount) AS total
       FROM transactions t
       JOIN categories c ON c.id = t.category_id
       WHERE t.user_id = $1 AND t.type = $2 ${range.sql.replaceAll('date', 't.date')}
       GROUP BY c.name
       ORDER BY total DESC`,
      [req.userId, type, ...range.params]
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// GET /api/stats/monthly  -> последние 6 месяцев [{ month: '2026-12', income, expense }]
router.get('/monthly', async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      `SELECT to_char(m.month, 'YYYY-MM') AS month,
              COALESCE(SUM(t.amount) FILTER (WHERE t.type = 'income'), 0)  AS income,
              COALESCE(SUM(t.amount) FILTER (WHERE t.type = 'expense'), 0) AS expense
       FROM generate_series(
              date_trunc('month', CURRENT_DATE) - INTERVAL '5 months',
              date_trunc('month', CURRENT_DATE),
              INTERVAL '1 month'
            ) AS m(month)
       LEFT JOIN transactions t
         ON t.user_id = $1 AND date_trunc('month', t.date) = m.month
       GROUP BY m.month
       ORDER BY m.month`,
      [req.userId]
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

export default router;
