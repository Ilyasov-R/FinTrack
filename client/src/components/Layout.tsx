import { NavLink, Outlet } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../hooks';
import { logout } from '../store/authSlice';
import styles from './Layout.module.css';

const links = [
  { to: '/', label: 'Обзор', end: true },
  { to: '/transactions', label: 'Операции', end: false },
  { to: '/categories', label: 'Категории', end: false },
];

export default function Layout() {
  const dispatch = useAppDispatch();
  const email = useAppSelector((s) => s.auth.user?.email);

  return (
    <div className={styles.wrapper}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <span className={styles.logo}>FinTrack</span>
          <nav className={styles.nav}>
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.end}
                className={({ isActive }) => (isActive ? `${styles.link} ${styles.active}` : styles.link)}
              >
                {l.label}
              </NavLink>
            ))}
          </nav>
          <div className={styles.user}>
            <span className={styles.email}>{email}</span>
            <button className="btn-ghost" onClick={() => dispatch(logout())}>
              Выйти
            </button>
          </div>
        </div>
      </header>
      <main className={styles.main}>
        <Outlet />
      </main>
    </div>
  );
}
