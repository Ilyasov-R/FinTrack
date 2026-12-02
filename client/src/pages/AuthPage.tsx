import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../hooks';
import { clearAuthError, login, register } from '../store/authSlice';
import styles from './AuthPage.module.css';

interface Props {
  mode: 'login' | 'register';
}

export default function AuthPage({ mode }: Props) {
  const dispatch = useAppDispatch();
  const { loading, error } = useAppSelector((s) => s.auth);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const isLogin = mode === 'login';

  // при переключении между входом и регистрацией сбрасываем старую ошибку
  useEffect(() => {
    dispatch(clearAuthError());
  }, [dispatch, mode]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    dispatch((isLogin ? login : register)({ email, password }));
  };

  return (
    <div className={styles.page}>
      <form className={`card ${styles.form}`} onSubmit={handleSubmit}>
        <h1 className={styles.title}>FinTrack</h1>
        <p className="muted">{isLogin ? 'Войдите в аккаунт' : 'Создайте аккаунт'}</p>

        <label className={styles.field}>
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
          />
        </label>

        <label className={styles.field}>
          Пароль
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Минимум 6 символов"
            minLength={6}
            required
          />
        </label>

        {error && <p className="error">{error}</p>}

        <button className="btn" type="submit" disabled={loading}>
          {loading ? 'Подождите…' : isLogin ? 'Войти' : 'Зарегистрироваться'}
        </button>

        <p className={styles.switch}>
          {isLogin ? (
            <>
              Нет аккаунта? <Link to="/register">Регистрация</Link>
            </>
          ) : (
            <>
              Уже есть аккаунт? <Link to="/login">Войти</Link>
            </>
          )}
        </p>
      </form>
    </div>
  );
}
