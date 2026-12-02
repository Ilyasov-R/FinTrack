import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../hooks';
import { fetchStats, setMonth } from '../store/statsSlice';
import StatsCards from '../components/StatsCards';
import CategoryPieChart from '../components/CategoryPieChart';
import MonthlyChart from '../components/MonthlyChart';
import styles from './DashboardPage.module.css';

export default function DashboardPage() {
  const dispatch = useAppDispatch();
  const { month, summary, expenseByCategory, monthly, loading, error } = useAppSelector((s) => s.stats);

  // перезагружаем статистику при смене месяца
  useEffect(() => {
    dispatch(fetchStats(month));
  }, [dispatch, month]);

  return (
    <div className={styles.page}>
      <div className={styles.top}>
        <h1>Обзор</h1>
        <input
          type="month"
          value={month}
          onChange={(e) => e.target.value && dispatch(setMonth(e.target.value))}
        />
      </div>

      {error && <p className="error">{error}</p>}

      <div className={loading ? styles.loading : undefined}>
        <StatsCards summary={summary} />
        <div className={styles.charts}>
          <CategoryPieChart data={expenseByCategory} />
          <MonthlyChart data={monthly} />
        </div>
      </div>
    </div>
  );
}
