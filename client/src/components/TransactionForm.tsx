import { useState, type FormEvent } from 'react';
import { useAppDispatch, useAppSelector } from '../hooks';
import { createTransaction, updateTransaction } from '../store/transactionsSlice';
import { todayISO } from '../utils/format';
import type { Transaction, TxType } from '../types';
import styles from './TransactionForm.module.css';

interface Props {
  editing: Transaction | null; // null — создаём новую
  onClose: () => void;
  onSaved: () => void;
}

export default function TransactionForm({ editing, onClose, onSaved }: Props) {
  const dispatch = useAppDispatch();
  const categories = useAppSelector((s) => s.categories.items);

  const [type, setType] = useState<TxType>(editing?.type ?? 'expense');
  const [amount, setAmount] = useState(editing ? String(editing.amount) : '');
  const [categoryId, setCategoryId] = useState<number | ''>(editing?.categoryId ?? '');
  const [date, setDate] = useState(editing?.date ?? todayISO());
  const [note, setNote] = useState(editing?.note ?? '');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const options = categories.filter((c) => c.type === type);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (categoryId === '') {
      setError('Выберите категорию');
      return;
    }

    const body = { type, amount: Number(amount), note, date, categoryId };
    setSaving(true);
    setError(null);

    const action = editing
      ? updateTransaction({ id: editing.id, body })
      : createTransaction(body);
    const result = await dispatch(action);

    setSaving(false);
    if (result.meta.requestStatus === 'fulfilled') {
      onSaved();
    } else {
      setError((result.payload as string) ?? 'Не удалось сохранить');
    }
  };

  return (
    <div className={styles.overlay} onClick={onClose}>
      <form className={`card ${styles.modal}`} onClick={(e) => e.stopPropagation()} onSubmit={handleSubmit}>
        <h2>{editing ? 'Изменить операцию' : 'Новая операция'}</h2>

        <div className={styles.toggle}>
          {(['expense', 'income'] as const).map((t) => (
            <button
              key={t}
              type="button"
              className={type === t ? `${styles.toggleBtn} ${styles.toggleActive}` : styles.toggleBtn}
              onClick={() => {
                setType(t);
                setCategoryId(''); // у доходов и расходов разные категории
              }}
            >
              {t === 'expense' ? 'Расход' : 'Доход'}
            </button>
          ))}
        </div>

        <label className={styles.field}>
          Сумма
          <input
            type="number"
            min="0.01"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />
        </label>

        <label className={styles.field}>
          Категория
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value ? Number(e.target.value) : '')}
            required
          >
            <option value="">Выберите…</option>
            {options.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>

        <label className={styles.field}>
          Дата
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
        </label>

        <label className={styles.field}>
          Заметка
          <input value={note} onChange={(e) => setNote(e.target.value)} maxLength={255} placeholder="Необязательно" />
        </label>

        {error && <p className="error">{error}</p>}

        <div className={styles.buttons}>
          <button className="btn-ghost" type="button" onClick={onClose}>
            Отмена
          </button>
          <button className="btn" type="submit" disabled={saving}>
            {saving ? 'Сохраняю…' : 'Сохранить'}
          </button>
        </div>
      </form>
    </div>
  );
}
