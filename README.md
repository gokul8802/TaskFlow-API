# TaskFlow API

A RESTful Task Management API built using Node.js, Express.js, and PostgreSQL. It provides user authentication, secure task management, and CRUD operations.

## Features

- User Registration and Login
- Password Hashing using bcryptjs
- JWT-based Authentication
- Create, Read, Update, and Delete Tasks
- User-specific Task Access
- Input Validation
- PostgreSQL Database
- Secure HTTP Headers using Helmet

## Technologies Used

- Node.js
- Express.js
- PostgreSQL (`pg`)
- bcryptjs
- JSON Web Token (JWT)
- express-validator
- dotenv
- Helmet

## Installation

1. Clone the repository:

   ```bash
   git clone 
   https://github.com/gokul8802/TaskFlow-API
   ```

2. Navigate to the project folder:

   ```bash
   cd TaskFlow-API
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Copy `.env.example` to `.env` and set local values:

   ```env
   PORT=5000
   NODE_ENV=development
   DATABASE_URL=postgresql://postgres:password@localhost:5432/taskflow
   DATABASE_SSL=false
   JWT_SECRET=replace-with-a-long-random-secret
   JWT_EXPIRES_IN=1d
   FRONTEND_URL=http://localhost:5173
   ```

   Never commit `.env`. Keep its values in the deployment provider's environment settings.

5. Run migrations and start the server:

   ```bash
   npm run migrate
   npm start
   ```

The API runs at `http://localhost:5000`.

The server also automatically applies pending migrations during startup.

## API Endpoints

### 1. User Registration

- Method: POST
- Endpoint: `/api/auth/register`
- Authentication: Not required

Request Body:

```json
{
  "name": "Test User",
  "email": "testuser@example.com",
  "password": "Test@12345"
}
```

Success Response: `201 Created`

### 2. User Login

- Method: POST
- Endpoint: `/api/auth/login`
- Authentication: Not required

Request Body:

```json
{
  "email": "testuser@example.com",
  "password": "Test@12345"
}
```

Success Response: `200 OK`

Returns a JWT authentication token.

### 3. Get All Tasks

- Method: GET
- Endpoint: `/api/tasks`
- Authentication: Required

Returns all tasks belonging to the authenticated user.

### 4. Create Task

- Method: POST
- Endpoint: `/api/tasks`
- Authentication: Required

Request Body:

```json
{
  "title": "Complete project",
  "description": "Build a REST API",
  "status": "pending"
}
```

Success Response: `201 Created`

### 5. Get Task by ID

- Method: GET
- Endpoint: `/api/tasks/:id`
- Authentication: Required

Returns a specific task belonging to the authenticated user.

### 6. Update Task

- Method: PUT
- Endpoint: `/api/tasks/:id`
- Authentication: Required

Request Body:

```json
{
  "title": "Updated project",
  "description": "Complete API development",
  "status": "in-progress"
}
```

Success Response: `200 OK`

### 7. Delete Task

- Method: DELETE
- Endpoint: `/api/tasks/:id`
- Authentication: Required

Success Response: `200 OK`
## API Response Examples

### 1. Registration Response — 201 Created

```json
{
  "success": true,
  "message": "User registered successfully",
  "user": {
    "id": 1,
    "name": "Test User",
    "email": "testuser@example.com"
  }
}
```

### 2. Login Response — 200 OK

```json
{
  "success": true,
  "message": "Login successful",
  "token": "YOUR_JWT_TOKEN",
  "user": {
    "id": 1,
    "name": "Test User",
    "email": "testuser@example.com"
  }
}
```

### 3. Get All Tasks Response — 200 OK

```json
{
  "success": true,
  "count": 1,
  "tasks": [
    {
      "id": 1,
      "user_id": 1,
      "title": "Complete project",
      "description": "Build a REST API",
      "status": "pending"
    }
  ]
}
```

### 4. Create Task Response — 201 Created

```json
{
  "success": true,
  "message": "Task created successfully",
  "task": {
    "id": 1,
    "title": "Complete project",
    "description": "Build a REST API",
    "status": "pending"
  }
}
```

### 5. Get Task by ID Response — 200 OK

```json
{
  "success": true,
  "task": {
    "id": 1,
    "user_id": 1,
    "title": "Complete project",
    "description": "Build a REST API",
    "status": "pending"
  }
}
```

### 6. Update Task Response — 200 OK

```json
{
  "success": true,
  "message": "Task updated successfully"
}
```

### 7. Delete Task Response — 200 OK

```json
{
  "success": true,
  "message": "Task deleted successfully"
}
```

### Error Responses

**401 Unauthorized**

```json
{
  "success": false,
  "message": "Access denied. Authentication token required."
}
```

**404 Not Found**

```json
{
  "success": false,
  "message": "Task not found"
}
```
## Authentication

Protected task endpoints require a valid JWT token.

Add the following header to authenticated requests:

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

Obtain the token by using the login endpoint.

## Supported Task Status

- pending
- in-progress
- completed

## Render deployment

1. Create a Render PostgreSQL database and copy its internal or external `DATABASE_URL`.
2. Create a Render web service using this repository.
3. Set the build command to `npm install`.
4. Set the start command to `npm start`.
5. Add these environment variables in Render:
   - `DATABASE_URL`
   - `JWT_SECRET` with a strong random value
   - `JWT_EXPIRES_IN=1d`
   - `NODE_ENV=production`
   - `FRONTEND_URL=https://your-frontend-url`
   - `DATABASE_SSL=true` when the PostgreSQL host requires SSL
6. Open `/api/health` after deployment; it should return `200` only when PostgreSQL is reachable.

## HTTP Status Codes

| Status Code | Description |
|---|---|
| 200 | Successful request |
| 201 | Resource created |
| 400 | Validation error |
| 401 | Missing or invalid authentication |
| 404 | Resource not found |
| 409 | Duplicate email |
| 500 | Internal server error |

## Database

SQLite is used to store user and task information.

Passwords are stored as bcrypt hashes. Each task is associated with its owner.

## Testing

The API was tested using Postman.

Tested scenarios include:

- User registration and login
- All CRUD operations
- Missing authentication token
-