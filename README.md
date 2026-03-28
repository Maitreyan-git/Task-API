# Task Management REST API

A RESTful API for managing tasks with user authentication, built with Node.js, Express, and MySQL.

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MySQL
- **Authentication:** JWT (JSON Web Tokens)
- **Password Hashing:** bcryptjs

## Project Structure
```
task-api/
├── src/
│   ├── config/
│   │   └── db.js           # Database connection
│   ├── controllers/
│   │   ├── authController.js   # Register & Login logic
│   │   └── taskController.js   # Task CRUD logic
│   ├── middleware/
│   │   ├── authMiddleware.js   # JWT verification
│   │   └── errorHandler.js    # Global error handler
│   ├── routes/
│   │   ├── authRoutes.js   # Auth endpoints
│   │   └── taskRoutes.js   # Task endpoints
│   └── app.js              # Entry point
├── .env.example
├── schema.sql
├── package.json
└── README.md
```

## Prerequisites

Make sure you have these installed:
- [Node.js](https://nodejs.org) v18 or above
- [MySQL](https://dev.mysql.com/downloads/) v8 or above

## Setup Steps

### 1. Clone the repository
```bash
git clone https://github.com/yourusername/task-api.git
cd task-api
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure environment variables
```bash
cp .env.example .env
```

Open `.env` and fill in your values:
```env
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=yourpassword
DB_NAME=taskdb
JWT_SECRET=yoursecretkey
```

### 4. Set up the database

Login to MySQL and run the schema file:
```bash
mysql -u root -p < schema.sql
```

Or manually run the contents of `schema.sql` in MySQL Workbench.

### 5. Start the server
```bash
# Development
npm run dev

# Production
npm start
```

Server will run at `http://localhost:3000`

---

## API Endpoints

### Auth Routes

| Method | Endpoint | Auth Required | Description |
|--------|----------|---------------|-------------|
| POST | `/api/auth/register` | No | Register a new user |
| POST | `/api/auth/login` | No | Login and get token |

### Task Routes

| Method | Endpoint | Auth Required | Description |
|--------|----------|---------------|-------------|
| POST | `/api/tasks` | Yes | Create a new task |
| GET | `/api/tasks` | Yes | Get all tasks (paginated) |
| PATCH | `/api/tasks/:id/status` | Yes | Update task status |
| DELETE | `/api/tasks/:id` | Yes | Delete a task |

---

## Authentication

This API uses JWT authentication. After logging in, include the token in all task requests:
```
Authorization: Bearer <your_token>
```

---

## Pagination

The `GET /api/tasks` endpoint supports pagination:
```
GET /api/tasks?page=1&limit=10
```

| Parameter | Default | Description |
|-----------|---------|-------------|
| page | 1 | Page number |
| limit | 10 | Results per page |

---

## Sample Requests & Responses

### Register
```json
POST /api/auth/register
{
  "name": "John Doe",
  "email": "john@gmail.com",
  "password": "123456"
}

Response (201):
{
  "message": "User registered successfully"
}
```

### Login
```json
POST /api/auth/login
{
  "email": "john@gmail.com",
  "password": "123456"
}

Response (200):
{
  "message": "Login successful",
  "token": "eyJhbGci...",
  "user": {
    "id": "uuid",
    "name": "John Doe",
    "email": "john@gmail.com"
  }
}
```

### Create Task
```json
POST /api/tasks
Authorization: Bearer <token>
{
  "title": "My First Task",
  "description": "Task description here"
}

Response (201):
{
  "message": "Task created",
  "task": {
    "id": "uuid",
    "title": "My First Task",
    "description": "Task description here",
    "status": "pending",
    "user_id": "uuid"
  }
}
```

### Get All Tasks
```json
GET /api/tasks?page=1&limit=10
Authorization: Bearer <token>

Response (200):
{
  "tasks": [...],
  "pagination": {
    "total": 1,
    "page": 1,
    "limit": 10,
    "totalPages": 1
  }
}
```

### Update Task Status
```json
PATCH /api/tasks/:id/status
Authorization: Bearer <token>
{
  "status": "in-progress"
}

Response (200):
{
  "message": "Task updated",
  "task": { ... }
}
```

### Delete Task
```json
DELETE /api/tasks/:id
Authorization: Bearer <token>

Response (200):
{
  "message": "Task deleted successfully"
}
```

---

## Database Schema
```sql
CREATE TABLE users (
  id VARCHAR(36) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE tasks (
  id VARCHAR(36) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  status ENUM('pending', 'in-progress', 'completed') DEFAULT 'pending',
  user_id VARCHAR(36) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

## Environment Variables

| Variable | Description |
|----------|-------------|
| PORT | Port the server runs on |
| DB_HOST | MySQL host |
| DB_USER | MySQL username |
| DB_PASSWORD | MySQL password |
| DB_NAME | MySQL database name |
| JWT_SECRET | Secret key for JWT signing |