# FinTrack

**Веб-приложение для учёта личных финансов.** Записывайте доходы и расходы, раскладывайте их по категориям и смотрите, куда уходят деньги, на наглядных графиках.

![React](https://img.shields.io/badge/React-18-61dafb?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript&logoColor=white)
![Redux Toolkit](https://img.shields.io/badge/Redux_Toolkit-2-764abc?logo=redux&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Express-339933?logo=node.js&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169e1?logo=postgresql&logoColor=white)

## Скриншоты

**Обзор.** Итоги за месяц, расходы по категориям и динамика за полгода.

![Обзор](docs/dashboard.png)

**Операции.** Фильтры, поиск, редактирование и удаление.

![Операции](docs/transactions.png)

<table>
  <tr>
    <td width="50%"><b>Категории</b><br><img src="docs/categories.png" alt="Категории"></td>
    <td width="50%"><b>Вход</b><br><img src="docs/login.png" alt="Вход"></td>
  </tr>
</table>

## О проекте

FinTrack решает простую задачу: понять, сколько вы зарабатываете, сколько тратите и на что именно. Каждый пользователь работает в своём аккаунте и видит только свои данные.

Что можно делать в приложении:

- **Вести учёт операций.** Добавлять, редактировать и удалять доходы и расходы с суммой, датой и заметкой.
- **Группировать по категориям.** После регистрации доступен готовый набор категорий (продукты, транспорт, жильё и другие), можно создавать свои.
- **Искать и фильтровать.** Фильтры по типу операции, категории и периоду, поиск по заметке, постраничный вывод.
- **Анализировать траты.** На дашборде показаны доходы, расходы и баланс за выбранный месяц, круговая диаграмма расходов по категориям и динамика за последние 6 месяцев.

## Технологии

| Слой | Инструменты |
|---|---|
| Клиент | React 18, TypeScript, Redux Toolkit, React Router, Axios, Recharts, CSS Modules, Vite |
| Сервер | Node.js, Express, `pg` (PostgreSQL), JWT, bcrypt, CORS |
| База данных | PostgreSQL |

## Особенности реализации

- **Аутентификация на JWT.** Пароли хранятся в виде bcrypt-хэшей, защищённые маршруты есть и на клиенте, и на сервере, сессия восстанавливается по токену при перезагрузке страницы.
- **Изоляция данных.** Все запросы к базе фильтруются по `user_id` из токена, поэтому пользователь не может получить или изменить чужие записи.
- **Серверная валидация.** Сумма, дата, тип и принадлежность категории проверяются на бэкенде независимо от клиента.
- **Аналитика в SQL.** Итоги и графики считаются на стороне базы (`SUM ... FILTER`, `GROUP BY`, `generate_series`), а не на клиенте.
- **Типизированное состояние.** Redux Toolkit с `createAsyncThunk`, типизированные хуки, фильтры и номер страницы лежат в сторе.
- **Регистрация в транзакции.** Создание пользователя и стартовых категорий выполняется атомарно: либо всё, либо ничего.

## Быстрый старт

### Требования

- Node.js 18 или новее
- PostgreSQL 14 или новее

### 1. Клонирование и база данных

```bash
git clone https://github.com/<ваш-логин>/fintrack.git
cd fintrack

createdb -U postgres fintrack
```

### 2. Сервер

```bash
cd server
npm install
cp .env.example .env     # заполните значения, см. таблицу ниже
npm run db:init          # создаёт таблицы
npm run dev              # http://localhost:5000
```

| Переменная | Описание | Пример |
|---|---|---|
| `PORT` | Порт API | `5000` |
| `DATABASE_URL` | Строка подключения к PostgreSQL | `postgres://postgres:password@localhost:5432/fintrack` |
| `JWT_SECRET` | Секрет для подписи токенов, длинная случайная строка | `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `CLIENT_ORIGIN` | Адрес клиента для CORS | `http://localhost:5173` |

> **macOS:** порт 5000 по умолчанию занят службой AirPlay Receiver, из-за чего запросы получают ответ `403`. Либо отключите AirPlay Receiver в системных настройках, либо поставьте `PORT=5001` и обновите адрес прокси в `client/vite.config.ts`.

### 3. Клиент

```bash
cd client
npm install
npm run dev              # http://localhost:5173
```

В режиме разработки Vite проксирует запросы `/api` на сервер, настраивать CORS отдельно не нужно.

## API

Все маршруты, кроме регистрации и входа, требуют заголовок `Authorization: Bearer <token>`.

| Метод | Маршрут | Описание |
|---|---|---|
| `POST` | `/api/auth/register` | Регистрация |
| `POST` | `/api/auth/login` | Вход |
| `GET` | `/api/auth/me` | Текущий пользователь |
| `GET` | `/api/categories` | Список категорий |
| `POST` | `/api/categories` | Создать категорию |
| `DELETE` | `/api/categories/:id` | Удалить категорию (если в ней нет операций) |
| `GET` | `/api/transactions` | Список операций. Параметры: `type`, `categoryId`, `from`, `to`, `search`, `page`, `limit` |
| `POST` | `/api/transactions` | Создать операцию |
| `PUT` | `/api/transactions/:id` | Изменить операцию |
| `DELETE` | `/api/transactions/:id` | Удалить операцию |
| `GET` | `/api/stats/summary` | Доходы, расходы и баланс за период |
| `GET` | `/api/stats/by-category` | Суммы по категориям |
| `GET` | `/api/stats/monthly` | Динамика за последние 6 месяцев |

## Структура проекта

```
fintrack/
├── client/                 # React-приложение
│   └── src/
│       ├── api/            # Axios-инстанс с JWT-интерцептором
│       ├── store/          # Redux Toolkit: auth, categories, transactions, stats
│       ├── pages/          # Страницы: вход, обзор, операции, категории
│       ├── components/     # Layout, таблица, фильтры, форма, пагинация, графики
│       └── utils/          # Форматирование денег и дат
└── server/                 # REST API
    ├── db/schema.sql       # Схема базы данных
    └── src/
        ├── routes/         # auth, categories, transactions, stats
        └── middleware/     # Проверка JWT
```

## Деплой

В репозитории есть готовая конфигурация:

- **Сервер и база:** `render.yaml` для [Render](https://render.com) (создаёт веб-сервис и PostgreSQL, генерирует `JWT_SECRET`).
- **Клиент:** `client/vercel.json` для [Vercel](https://vercel.com). Root Directory: `client`, переменная окружения `VITE_API_URL` с адресом API.
- После деплоя укажите адрес клиента в `CLIENT_ORIGIN` на сервере.

На бесплатном тарифе Render сервис засыпает без нагрузки, поэтому первый запрос после паузы может занять около минуты.

## Планы развития

- [ ] Автотесты (Vitest, Supertest)
- [ ] Refresh-токены
- [ ] Экспорт операций в CSV
- [ ] Бюджеты по категориям и предупреждения о превышении
- [ ] Поддержка нескольких валют

## Автор

Разработано как pet-проект для портфолио. GitHub: [Ilyasov-R](https://github.com/Ilyasov-R)
