# Database Schema

MongoDB (Mongoose). Three collections: `users`, `clients`, `tasks`.

## Entity Relationship

```
+-----------+              +-----------+              +-----------+
|   User    |              |  Client   |              |   Task    |
+-----------+              +-----------+              +-----------+
| _id       |              | _id       |  1        N  | _id       |
| name      |              | fullName  |--------------| title     |
| email  UQ |              | email  UQ |              | description|
| password  |              | phone     |              | dueDate   |
| role      |              | company   |              | status    |
| timestamps|              | status    |              | clientId FK|
+-----------+              | timestamps|              | timestamps|
                           +-----------+              +-----------+
```

- A `Task` belongs to one `Client` (`clientId` references `Client._id`).
- A `Client` can have many `Task` documents.
- `User` is independent of `Client` in this version — every authenticated user can manage all clients. Only `admin` users can delete a client.
- Deleting a client cascades to its tasks (handled in `clientController.deleteClient`).

## Collections

### users

| Field      | Type     | Constraints                                       |
| ---------- | -------- | ------------------------------------------------- |
| _id        | ObjectId | primary key                                       |
| name       | String   | required, trimmed                                 |
| email      | String   | required, unique, lowercase, email format         |
| password   | String   | required, min 6 chars, bcrypt-hashed, `select:false` |
| role       | String   | enum: `user` \| `admin`, default `user`           |
| createdAt  | Date     | auto                                              |
| updatedAt  | Date     | auto                                              |

Indexes: `email` (unique).

### clients

| Field      | Type     | Constraints                                       |
| ---------- | -------- | ------------------------------------------------- |
| _id        | ObjectId | primary key                                       |
| fullName   | String   | required, trimmed                                 |
| email      | String   | required, unique, lowercase, email format         |
| phone      | String   | required, trimmed                                 |
| company    | String   | required, trimmed                                 |
| status     | String   | enum: `Active` \| `Inactive`, default `Active`    |
| createdAt  | Date     | auto                                              |
| updatedAt  | Date     | auto                                              |

Indexes: `email` (unique).

### tasks

| Field       | Type     | Constraints                                       |
| ----------- | -------- | ------------------------------------------------- |
| _id         | ObjectId | primary key                                       |
| title       | String   | required, trimmed                                 |
| description | String   | required, trimmed                                 |
| dueDate     | Date     | required                                          |
| status      | String   | enum: `Pending` \| `Completed`, default `Pending` |
| clientId    | ObjectId | required, ref `Client`                            |
| createdAt   | Date     | auto                                              |
| updatedAt   | Date     | auto                                              |

Indexes: `clientId` (recommended; queries always filter by it).

## Notes

- `email` uniqueness is enforced at the DB level (unique index). The error handler converts the resulting MongoDB error code `11000` into HTTP `409 Conflict`.
- Password hashing happens in a Mongoose `pre('save')` hook on the User model, so plain-text passwords never reach the controllers.
