# Mini CRM Backend

A small CRM REST API built with Node.js, Express and MongoDB. It supports user authentication (JWT), client management, and per-client task tracking.

## Tech Stack

- **Runtime:** Node.js (>= 18)
- **Framework:** Express 4
- **Database:** MongoDB with Mongoose
- **Auth:** JWT + bcrypt
- **Security:** helmet, cors, express-rate-limit
- **Logging:** morgan

## Project Structure

```
mini-crm-backend/
├── config/
│   └── db.js                # MongoDB connection
├── controllers/
│   ├── authController.js
│   ├── clientController.js
│   └── taskController.js
├── middleware/
│   ├── auth.js              # JWT auth + admin guard
│   └── errorHandler.js      # asyncWrap, 404, global error handler
├── models/
│   ├── User.js
│   ├── Client.js
│   └── Task.js
├── routes/
│   ├── authRoutes.js
│   ├── clientRoutes.js
│   └── taskRoutes.js
├── docs/
│   ├── SCHEMA.md
│   └── postman_collection.json
├── server.js
├── package.json
└── .env.example
```

## Getting Started

### 1. Clone and install

```bash
git clone <repo-url> mini-crm-backend
cd mini-crm-backend
npm install
```

### 2. Configure environment

Copy the example file and fill in your values:

```bash
cp .env.example .env
```

| Variable         | Description                                    |
| ---------------- | ---------------------------------------------- |
| `PORT`           | HTTP port (default `5000`)                     |
| `MONGO_URI`      | MongoDB connection string                      |
| `JWT_SECRET`     | Secret used to sign tokens (use a long random) |
| `JWT_EXPIRES_IN` | Token lifetime, e.g. `7d`                      |
| `NODE_ENV`       | `development` / `production`                   |

### 3. Run

```bash
npm run dev    # nodemon, auto-restart
npm start      # production
```

Server: `http://localhost:5000`

Health check: `GET /` returns `{ status: "ok" }`.

## Authentication

All protected routes expect:

```
Authorization: Bearer <jwt>
```

Tokens are issued by `/api/auth/signup` and `/api/auth/login`.

The first signup with `"role": "admin"` becomes the admin (only allowed when no admin exists). Subsequent signups are always plain users — admins are then promoted by an existing admin via the database.

## API Reference

### Auth

| Method | Endpoint            | Auth | Description                  |
| ------ | ------------------- | ---- | ---------------------------- |
| POST   | `/api/auth/signup`  | —    | Register a new user          |
| POST   | `/api/auth/login`   | —    | Log in, returns JWT          |
| GET    | `/api/auth/me`      | ✓    | Current user profile         |

**Signup body**

```json
{ "name": "John Doe", "email": "john@example.com", "password": "secret123" }
```

**Login body**

```json
{ "email": "john@example.com", "password": "secret123" }
```

### Clients

| Method | Endpoint            | Auth   | Description                            |
| ------ | ------------------- | ------ | -------------------------------------- |
| POST   | `/api/clients`      | user   | Create client                          |
| GET    | `/api/clients`      | user   | List clients (paginated, searchable)   |
| GET    | `/api/clients/:id`  | user   | Get one client                         |
| PUT    | `/api/clients/:id`  | user   | Update client                          |
| DELETE | `/api/clients/:id`  | admin  | Delete client (and its tasks)          |

**Query params on list:**
`page` (default 1), `limit` (default 10, max 100), `search` (matches name/email/company), `status` (`Active` | `Inactive`).

**Client body**

```json
{
  "fullName": "Jane Smith",
  "email": "jane@acme.io",
  "phone": "+91 9000000000",
  "company": "Acme Corp",
  "status": "Active"
}
```

### Tasks (per client)

| Method | Endpoint                    | Auth | Description              |
| ------ | --------------------------- | ---- | ------------------------ |
| POST   | `/api/tasks/:clientId`      | user | Create task for client   |
| GET    | `/api/tasks/:clientId`      | user | List tasks of client     |
| PUT    | `/api/tasks/:id`            | user | Update task              |
| DELETE | `/api/tasks/:id`            | user | Delete task              |

**Task body**

```json
{
  "title": "Follow up call",
  "description": "Discuss Q2 renewal",
  "dueDate": "2026-05-15",
  "status": "Pending"
}
```

## Response Conventions

Successful responses return `200`/`201` with a JSON body. Errors return:

```json
{ "msg": "<human readable message>" }
```

with the appropriate HTTP status:

| Status | Meaning                                |
| ------ | -------------------------------------- |
| 400    | Validation / bad request               |
| 401    | Missing or invalid token               |
| 403    | Authenticated but not allowed          |
| 404    | Resource not found                     |
| 409    | Conflict (e.g. duplicate email)        |
| 429    | Rate limit exceeded                    |
| 500    | Unexpected server error                |

## Security

- Passwords hashed with bcrypt (salt rounds 10), `password` field is `select: false`.
- JWT signed with `JWT_SECRET`, default lifetime `7d`.
- Helmet sets standard security headers; CORS enabled.
- Global rate limit: 100 req / 15 min / IP.
- Auth endpoints have a stricter limit: 20 req / 15 min / IP.
- Search input is regex-escaped to avoid ReDoS.

## Database Schema

See [`docs/SCHEMA.md`](docs/SCHEMA.md) for the full schema and entity relationships.

## API Collection

A ready-to-import Postman collection is in [`docs/postman_collection.json`](docs/postman_collection.json). Import it, set the `baseUrl` and `token` collection variables, and run.

## Notes

- Deleting a client cascades to its tasks (handled in the controller).
- The token contains `{ id, role }` and is verified by `middleware/auth.js`. The `admin` middleware adds the role gate.
- All async routes are wrapped with `asyncWrap`, so thrown errors flow into the centralized error handler in `middleware/errorHandler.js`.

## License

MIT
