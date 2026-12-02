import { useState, type FormEvent } from 'react';
import { useAppDispatch, useAppSelector } from '../hooks';
import { addCategory, removeCategory } from '../store/categoriesSlice';
import type { Category, TxType } from '../types';
import styles from './CategoriesPage.module.css';

function CategoryList({ title, items, onRemove }: { title: string; items: Category[]; onRemove: (id: number) => void }) {
  return (
    <div className="card">
      <h3 className={styles.listTitle}>{title}</h3>
      {items.length === 0 && <p className="muted">Пока пусто</p>}
      <ul className={styles.list}>
        {items.map((c) => (
          <li key={c.id} className={styles.item}>
            <span>{c.name}</span>
            <button className={styles.remove} onClick={() => onRemove(c.id)} aria-label={`Удалить ${c.name}`}>
              ✕
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function CategoriesPage() {
  const dispatch = useAppDispatch();
  const { items, error } = useAppSelector((s) => s.categories);
  const [name, setName] = useState('');
  const [type, setType] = useState<TxType>('expense');

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    const result = await dispatch(addCategory({ name: trimmed, type }));
    if (result.meta.requestStatus === 'fulfilled') setName('');
  };

  const handleRemove = (id: number) => {
    dispatch(removeCategory(id));
  };

  return (
    <div className={styles.page}>
      <h1>Категории</h1>

      <form className={`card ${styles.form}`} onSubmit={handleAdd}>
        <input
          className={styles.name}
          placeholder="Название новой категории"
          value={name}
          maxLength={50}
          onChange={(e) => setName(e.target.value)}
        />
        <select value={type} onChange={(e) => setType(e.target.value as TxType)}>
          <option value="expense">Расход</option>
          <option value="income">Доход</option>
        </select>
        <button className="btn" type="submit">
          Добавить
        </button>
      </form>

      {error && <p className="error">{error}</p>}

      <div className={styles.lists}>
        <CategoryList title="Расходы" items={items.filter((c) => c.type === 'expense')} onRemove={handleRemove} />
        <CategoryList title="Доходы" items={items.filter((c) => c.type === 'income')} onRemove={handleRemove} />
      </div>
    </div>
  );
}
