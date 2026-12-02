import { formatMoney } from '../utils/format';
import type { Summary } from '../types';
import styles from './StatsCards.module.css';

export default function StatsCards({ summary }: { summary: Summary }) {
  const items = [
    { label: 'Доходы', value: summary.income, className: styles.income },
    { label: 'Расходы', value: summary.expense, className: styles.expense },
    { label: 'Баланс', value: summary.balance, className: summary.balance < 0 ? styles.expense : styles.balance },
  ];

  return (
    <div className={styles.grid}>
      {items.map((item) => (
        <div key={item.label} className="card">
          <div className="muted">{item.label}</div>
          <div className={`${styles.value} ${item.className}`}>{formatMoney(item.value)}</div>
        </div>
      ))}
    </div>
  );
}
