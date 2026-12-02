# Cinema API (Homework 4 — Auth, JWT, Refresh Rotation & RBAC)

REST API сервісу бронювання місць у кінотеатрі на базі NestJS, PostgreSQL та TypeORM з автентифікацією (JWT + refresh-токени з атомарною ротацією) та рольовою авторизацією (`user` / `admin`).

## Вимоги
- Node.js 20+
- Docker та Docker Compose

## Налаштування змінних оточення

Створіть файл `.env` у корені проєкту за прикладом:

```env
PORT=3000
DB_HOST=localhost
DB_PORT=5434
DB_USER=cinema_user
DB_PASSWORD=cinema_pass
DB_NAME=cinema_db

JWT_SECRET=super-secret-cinema-jwt-key-change-me
JWT_ACCESS_TTL_MINUTES=15
REFRESH_TOKEN_TTL_DAYS=7

ADMIN_EMAIL=admin@cinema.local
ADMIN_PASSWORD=AdminPassword123