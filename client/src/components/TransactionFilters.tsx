import { useState } from 'react';
import { useAppDispatch, useAppSelector } from '../hooks';
import { resetFilters, setFilters } from '../store/transactionsSlice';
import type { TransactionFilters as Filters } from '../types';
import styles from './TransactionFilters.module.css';

export default function TransactionFilters() {
  const dispatch = useAppDispatch();
  const applied = useAppSelector((s) => s.transactions.filters);
  const categories = useAppSelector((s) => s.categories.items);

  // Локальная копия: поиск и даты применяются кнопкой, а не на каждый символ
  const [draft, setDraft] = useState<Filters>(applied);

  const update = (patch: Partial<Filters>) => setDraft((d) => ({ ...d, ...patch }));

  const visibleCategories = draft.type ? categories.filter((c) => c.type === draft.type) : categories;

  const handleReset = () => {
    dispatch(resetFilters());
    setDraft({ type: '', categoryId: null, from: '', to: '', search: '' });
  };

  return (
    <form
      className={`card ${styles.form}`}
      onSubmit={(e) => {
        e.preventDefault();
        dispatch(setFilters(draft));
      }}
    >
      <input
        className={styles.search}
        placeholder="Поиск по заметке…"
        value={draft.search}
        onChange={(e) => update({ search: e.target.value })}
      />

      <select
        value={draft.type}
        onChange={(e) => update({ type: e.target.value as Filters['type'], categoryId: null })}
      >
        <option value="">Все типы</option>
        <option value="income">Доходы</option>
        <option value="expense">Расходы</option>
      </select>

      <select
        value={draft.categoryId ?? ''}
        onChange={(e) => update({ categoryId: e.target.value ? Number(e.target.value) : null })}
      >
        <option value="">Все категории</option>
        {visibleCategories.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </select>

      <input type="date" value={draft.from} onChange={(e) => update({ from: e.target.value })} aria-label="С даты" />
      <input type="date" value={draft.to} onChange={(e) => update({ to: e.target.value })} aria-label="По дату" />

      <div className={styles.buttons}>
        <button className="btn" type="submit">
          Применить
        </button>
        <button className="btn-ghost" type="button" onClick={handleReset}>
          Сбросить
        </button>
      </div>
    </form>
  );
}
