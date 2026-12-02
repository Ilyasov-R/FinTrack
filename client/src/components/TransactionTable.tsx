import { formatDate, formatMoney } from '../utils/format';
import type { Transaction } from '../types';
import styles from './TransactionTable.module.css';

interface Props {
  items: Transaction[];
  onEdit: (tx: Transaction) => void;
  onDelete: (tx: Transaction) => void;
}

export default function TransactionTable({ items, onEdit, onDelete }: Props) {
  if (items.length === 0) {
    return <p className="muted">Операций не найдено</p>;
  }

  return (
    <div className={styles.wrap}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Дата</th>
            <th>Категория</th>
            <th>Заметка</th>
            <th className={styles.right}>Сумма</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {items.map((tx) => (
            <tr key={tx.id}>
              <td>{formatDate(tx.date)}</td>
              <td>{tx.categoryName}</td>
              <td className="muted">{tx.note || '—'}</td>
              <td className={`${styles.right} ${tx.type === 'income' ? styles.income : styles.expense}`}>
                {tx.type === 'income' ? '+' : '−'}
                {formatMoney(tx.amount)}
              </td>
              <td className={styles.actions}>
                <button className={styles.iconBtn} onClick={() => onEdit(tx)}>
                  Изменить
                </button>
                <button className={`${styles.iconBtn} ${styles.danger}`} onClick={() => onDelete(tx)}>
                  Удалить
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
