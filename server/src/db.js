import 'dotenv/config';
import pg from 'pg';

// DATE оставляем строкой 'YYYY-MM-DD' (иначе pg превращает в Date с часовым поясом)
pg.types.setTypeParser(1082, (value) => value);
// NUMERIC приходит строкой — приводим к числу
pg.types.setTypeParser(1700, (value) => parseFloat(value));

export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
});
