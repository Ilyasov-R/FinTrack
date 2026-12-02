import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { formatMoney, formatMonthShort } from '../utils/format';
import type { MonthStat } from '../types';
import styles from './Charts.module.css';

export default function MonthlyChart({ data }: { data: MonthStat[] }) {
  const prepared = data.map((m) => ({ ...m, label: formatMonthShort(m.month) }));

  return (
    <div className="card">
      <h3 className={styles.title}>Динамика за 6 месяцев</h3>
      <div className={styles.chart}>
        <ResponsiveContainer>
          <BarChart data={prepared}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="label" />
            <YAxis tickFormatter={(v: number) => (v >= 1000 ? `${v / 1000}k` : String(v))} width={48} />
            <Tooltip formatter={(value) => formatMoney(Number(value))} />
            <Legend />
            <Bar dataKey="income" name="Доходы" fill="#16a34a" radius={[4, 4, 0, 0]} />
            <Bar dataKey="expense" name="Расходы" fill="#e11d48" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
