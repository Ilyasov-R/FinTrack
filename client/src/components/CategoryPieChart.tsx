import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { formatMoney } from '../utils/format';
import type { CategoryStat } from '../types';
import styles from './Charts.module.css';

const COLORS = ['#4f46e5', '#0ea5e9', '#16a34a', '#f59e0b', '#e11d48', '#8b5cf6', '#14b8a6', '#64748b'];

export default function CategoryPieChart({ data }: { data: CategoryStat[] }) {
  return (
    <div className="card">
      <h3 className={styles.title}>Расходы по категориям</h3>
      {data.length === 0 ? (
        <p className="muted">В этом месяце расходов пока нет</p>
      ) : (
        <div className={styles.chart}>
          <ResponsiveContainer>
            <PieChart>
              <Pie data={data} dataKey="total" nameKey="name" innerRadius={55} outerRadius={95} paddingAngle={2}>
                {data.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => formatMoney(Number(value))} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
