import { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../hooks';
import { deleteTransaction, fetchTransactions, setPage } from '../store/transactionsSlice';
import { fetchStats } from '../store/statsSlice';
import TransactionFilters from '../components/TransactionFilters';
import TransactionTable from '../components/TransactionTable';
import TransactionForm from '../components/TransactionForm';
import Pagination from '../components/Pagination';
import type { Transaction } from '../types';
import styles from './TransactionsPage.module.css';

export default function TransactionsPage() {
  const dispatch = useAppDispatch();
  const { items, page, pages, total, filters, loading, error } = useAppSelector((s) => s.transactions);
  const month = useAppSelector((s) => s.stats.month);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Transaction | null>(null);

  // Список перезагружается при смене страницы или фильтров
  useEffect(() => {
    dispatch(fetchTransactions());
  }, [dispatch, page, filters]);

  const refreshAll = () => {
    dispatch(fetchTransactions());
    dispatch(fetchStats(month)); // чтобы дашборд не показывал устаревшие цифры
  };

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (tx: Transaction) => {
    setEditing(tx);
    setFormOpen(true);
  };

  const handleDelete = async (tx: Transaction) => {
    if (!window.confirm(`Удалить операцию «${tx.categoryName}» на ${tx.amount}?`)) return;
    const result = await dispatch(deleteTransaction(tx.id));
    if (result.meta.requestStatus === 'fulfilled') refreshAll();
  };

  return (
    <div className={styles.page}>
      <div className={styles.top}>
        <h1>Операции</h1>
        <button className="btn" onClick={openCreate}>
          + Добавить
        </button>
      </div>

      <TransactionFilters />

      {error && <p className="error">{error}</p>}

      <div className={loading ? styles.loading : undefined}>
        <TransactionTable items={items} onEdit={openEdit} onDelete={handleDelete} />
      </div>

      <Pagination page={page} pages={pages} total={total} onChange={(p) => dispatch(setPage(p))} />

      {formOpen && (
        <TransactionForm
          editing={editing}
          onClose={() => setFormOpen(false)}
          onSaved={() => {
            setFormOpen(false);
            refreshAll();
          }}
        />
      )}
    </div>
  );
}
