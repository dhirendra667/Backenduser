# Users REST API (v2)

RESTful API built with Node.js, Express.js, Sequelize ORM and PostgreSQL.  
Follows a clean layered architecture: **Repository → Service → Controller**.  
Supports full CRUD on Users with JWT authentication, pagination, Swagger docs, Sequelize CLI migrations, and Jest unit tests.

---

## Tech Stack

- **Node.js + Express** – web framework
- **Sequelize + pg** – ORM for PostgreSQL
- **sequelize-cli** – database migrations and seeders
- **bcryptjs** – password hashing
- **jsonwebtoken** – JWT auth
- **http-status-codes** – semantic status codes
- **swagger-jsdoc + swagger-ui-express** – API documentation
- **Jest + Supertest** – unit testing

---

## Project Structure

```
src/
├── config/          → env vars, DB connection, Swagger config
├── models/          → Sequelize model definitions
├── errors/          → typed error classes (BadRequest, NotFound, etc.)
├── repositories/    → raw DB calls only
├── services/        → all business logic
├── controllers/     → thin req/res handlers
├── validators/      → field validation rules
├── middlewares/     → auth and validation middlewares
├── routes/          → Express routers
└── utils/           → auth helpers, success/error response shapes
migrations/          → Sequelize CLI migration files
seeders/             → Sequelize CLI seed files
tests/               → Jest + Supertest unit tests
```

---

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Copy env file and fill in your values
cp .env.example .env

# 3. Make sure PostgreSQL is running and the DB exists
# createdb users_db

# 4. Run migrations (creates the Users table)
npm run db:migrate

# 5. (Optional) Seed a demo user
npm run db:seed

# 6. Start dev server
npm run dev
```

---

## Environment Variables

| Variable      | Description                        |
|---------------|------------------------------------|
| `PORT`        | Server port (default 5000)         |
| `DB_NAME`     | PostgreSQL database name           |
| `DB_USER`     | PostgreSQL username                |
| `DB_PASSWORD` | PostgreSQL password                |
| `DB_HOST`     | Database host (default localhost)  |
| `DB_PORT`     | Database port (default 5432)       |
| `JWT_SECRET`  | Secret key for JWT signing         |
| `JWT_EXPIRY`  | Token expiry e.g. `7d`             |

---

## API Routes

### Auth

| Method | Route                   | Description         |
|--------|-------------------------|---------------------|
| POST   | `/api/v1/auth/register` | Register new user   |
| POST   | `/api/v1/auth/login`    | Login, get token    |

### Users (all require `Authorization: Bearer <token>`)

| Method | Route               | Description                            |
|--------|---------------------|----------------------------------------|
| GET    | `/api/v1/users`     | Get all users (`?page=1&limit=10`)     |
| GET    | `/api/v1/users/:id` | Get user by id                         |
| POST   | `/api/v1/users`     | Create a new user                      |
| PUT    | `/api/v1/users/:id` | Update user by id                      |
| DELETE | `/api/v1/users/:id` | Delete user by id                      |

---

## Swagger Docs

```
http://localhost:5000/api-docs
```

---

## Running Tests

```bash
npm test
```

---

## Database Commands

```bash
npm run db:migrate        # Run all pending migrations
npm run db:migrate:undo   # Undo last migration
npm run db:seed           # Seed demo user
npm run db:seed:undo      # Remove seeded data
```
