# DCMS Backend — v2.0.0
**Department Consultation Management System · Express + MySQL**

---

## 📁 Project Structure

```
dcms-backend/
├── src/
│   ├── server.js                  ← Entry point
│   ├── config/
│   │   ├── database.js            ← MySQL connection pool
│   │   ├── schema.sql             ← All 16 tables (run first)
│   │   ├── seed.sql               ← Sample data matching the UI mock data
│   │   └── setupDb.js             ← One-command DB setup script
│   ├── middleware/
│   │   └── auth.js                ← JWT verify + role guard
│   ├── controllers/
│   │   ├── authController.js      ← login, signup, me, change-password
│   │   ├── consultationController.js ← CRUD + status + minutes
│   │   ├── scheduleController.js  ← Professor schedule management
│   │   ├── userController.js      ← Admin user management
│   │   ├── notificationController.js
│   │   ├── dashboardController.js ← Stats + audit logs
│   │   └── referenceController.js ← Lookup data (departments, courses…)
│   └── routes/
│       ├── auth.js
│       ├── consultations.js
│       ├── schedules.js
│       ├── users.js
│       ├── notifications.js
│       └── reference.js
├── .env.example
├── package.json
└── README.md
```

---

## ⚡ Quick Start

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment
```bash
cp .env.example .env
# Edit .env and set your MySQL password
```

**.env file:**
```
PORT=3001
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=DCMS
JWT_SECRET=change_this_to_a_long_random_string
JWT_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:5173
```

### 3. Set up the database (schema + seed in one command)
```bash
npm run db:setup
```
This creates the `DCMS` database, all 16 tables, indexes, and inserts the sample data.

### 4. Start the server
```bash
# Development (auto-restart on file changes)
npm run dev

# Production
npm start
```

Server runs at: **http://localhost:3001**

---

## 🔑 Default Login Credentials

All seeded accounts use password: **`Password123!`**

| Role       | Email                          |
|------------|-------------------------------|
| SuperAdmin | maria.santos@tip.edu.ph        |
| Secretary  | jennifer.enriquez@tip.edu.ph   |
| Secretary  | ruth.lagumbay@tip.edu.ph       |
| Professor  | jayson.ferrer@tip.edu.ph       |
| Professor  | miko.gorospe@tip.edu.ph        |
| Student    | 2410595@tip.edu.ph             |
| Student    | 2411234@tip.edu.ph             |

---

## 📡 API Reference

### Authentication
| Method | Endpoint                    | Access  | Description               |
|--------|-----------------------------|---------|---------------------------|
| POST   | `/api/auth/login`           | Public  | Login, returns JWT token  |
| POST   | `/api/auth/signup`          | Public  | Student self-registration |
| GET    | `/api/auth/me`              | Auth    | Get current user profile  |
| POST   | `/api/auth/change-password` | Auth    | Change own password       |

**Login Request:**
```json
{ "email": "maria.santos@tip.edu.ph", "password": "Password123!" }
```
**Login Response:**
```json
{
  "success": true,
  "token": "eyJhbGci...",
  "user": {
    "UserID": 1,
    "Email": "maria.santos@tip.edu.ph",
    "RoleName": "SuperAdmin",
    "AccessLevel": 4,
    "DisplayName": "Dr. Maria Santos"
  }
}
```

---

### Consultations
| Method | Endpoint                          | Access                        | Description              |
|--------|-----------------------------------|-------------------------------|--------------------------|
| GET    | `/api/consultations`              | All                           | List (filtered by role)  |
| GET    | `/api/consultations/:id`          | All                           | Single request details   |
| POST   | `/api/consultations`              | Student                       | Create new request       |
| PATCH  | `/api/consultations/:id/status`   | Professor / Secretary / Admin | Approve/Cancel/Complete  |
| POST   | `/api/consultations/:id/minutes`  | Professor                     | Submit consultation minutes |
| GET    | `/api/consultations/:id/minutes`  | All                           | Get minutes              |

**Query Filters:** `?status=Pending&startDate=2026-03-01&endDate=2026-03-31`

**Create Consultation:**
```json
{
  "professorId": 1,
  "scheduleId": 1,
  "categoryId": 1,
  "subjectId": 9,
  "specificConcern": "Need help with my thesis proposal",
  "consultationDate": "2026-03-10"
}
```

**Update Status:**
```json
{ "status": "Approved" }
{ "status": "Cancelled", "cancellationReason": "Professor unavailable" }
```

---

### Schedules
| Method | Endpoint                      | Access                        | Description            |
|--------|-------------------------------|-------------------------------|------------------------|
| GET    | `/api/schedules`              | All                           | List schedules         |
| POST   | `/api/schedules`              | Professor / Secretary / Admin | Add availability slot  |
| PATCH  | `/api/schedules/:id/cancel`   | Professor / Secretary / Admin | Cancel a slot          |
| DELETE | `/api/schedules/:id`          | Professor / Admin             | Delete an Open slot    |

**Query Filters:** `?professorId=1&date=2026-03-10&status=Open`

**Create Schedule:**
```json
{
  "availableDate": "2026-03-15",
  "startTime": "09:00:00",
  "endTime": "10:00:00"
}
```

---

### Users (Admin Management)
| Method | Endpoint                        | Access              | Description        |
|--------|---------------------------------|---------------------|--------------------|
| GET    | `/api/users`                    | Secretary / Admin   | List all users     |
| GET    | `/api/users/:id`                | Secretary / Admin   | Get user details   |
| POST   | `/api/users`                    | Secretary / Admin   | Create account     |
| PATCH  | `/api/users/:id`                | Secretary / Admin   | Update user        |
| PATCH  | `/api/users/:id/reset-password` | Secretary / Admin   | Reset password     |

**Create User (Faculty):**
```json
{
  "email": "new.professor@tip.edu.ph",
  "password": "Password123!",
  "roleName": "Professor",
  "displayName": "Engr. New Professor",
  "departmentId": 1,
  "specialization": "Computer Engineering"
}
```

---

### Dashboard
| Method | Endpoint                    | Access     | Description             |
|--------|-----------------------------|------------|-------------------------|
| GET    | `/api/dashboard/stats`      | All        | Role-aware stats        |
| GET    | `/api/dashboard/audit-logs` | SuperAdmin | System audit trail      |

---

### Notifications
| Method | Endpoint                        | Access | Description               |
|--------|---------------------------------|--------|---------------------------|
| GET    | `/api/notifications`            | Auth   | Get my notifications      |
| GET    | `/api/notifications/unread-count`| Auth  | Count of unread           |
| PATCH  | `/api/notifications/:id/read`   | Auth   | Mark one as read          |
| PATCH  | `/api/notifications/read-all`   | Auth   | Mark all as read          |

---

### Reference / Lookup Data
| Method | Endpoint           | Description                  |
|--------|--------------------|------------------------------|
| GET    | `/api/departments` | All departments              |
| GET    | `/api/courses`     | Courses (filter: departmentId)|
| GET    | `/api/curricula`   | Curricula (filter: courseId) |
| GET    | `/api/subjects`    | Subjects (filter: curriculumId, yearLevel, semester) |
| GET    | `/api/categories`  | Consultation categories      |
| GET    | `/api/professors`  | Professors list              |
| GET    | `/api/students`    | Students list (Admin only)   |

---

## 🔐 Role Permissions Summary

| Feature                    | Student | Professor | Secretary | SuperAdmin |
|----------------------------|:-------:|:---------:|:---------:|:----------:|
| Login / Signup             | ✅      | ✅        | ✅        | ✅         |
| View own consultations     | ✅      | ✅        | ✅        | ✅         |
| View all consultations     | ❌      | ❌        | ✅        | ✅         |
| Create consultation request| ✅      | ❌        | ❌        | ❌         |
| Approve / Reject request   | ❌      | ✅        | ✅        | ✅         |
| Submit consultation minutes| ❌      | ✅        | ❌        | ❌         |
| Manage schedules           | ❌      | ✅        | ✅        | ✅         |
| Create user accounts       | ❌      | ❌        | ✅        | ✅         |
| View audit logs            | ❌      | ❌        | ❌        | ✅         |

---

## 🔌 Connecting the Frontend

In your React frontend, send the JWT token in every request:

```typescript
// src/api/client.ts
const API_BASE = 'http://localhost:3001/api';

export const apiClient = async (endpoint: string, options: RequestInit = {}) => {
  const token = localStorage.getItem('dcms_token');
  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  return res.json();
};

// Login example
export const loginUser = async (email: string, password: string) => {
  const data = await apiClient('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  if (data.success) {
    localStorage.setItem('dcms_token', data.token);
    localStorage.setItem('dcms_user', JSON.stringify(data.user));
  }
  return data;
};
```

---

## 🗄️ Database Schema Overview

```
ROLE ──────────────── USER_ACCOUNT
                           │
              ┌────────────┼────────────┐
              │            │            │
           STUDENT     PROFESSOR   SECRETARY_INFO
              │            │
              │      PROFESSOR_SCHEDULE ──── PROFESSOR_COURSE ── COURSE
              │            │                                        │
              └──── CONSULTATION_REQUEST                       CURRICULUM
                         │    │                                    │
               CONSULTATION   NOTIFICATION_LOG          CURRICULUM_SUBJECT
               _MINUTES
                         │
                     AUDIT_LOG
```

---

## 🛠️ Tech Stack

- **Runtime:** Node.js (ES Modules)
- **Framework:** Express 4
- **Database:** MySQL 8+ via `mysql2`
- **Auth:** JWT (`jsonwebtoken`) + bcrypt (`bcryptjs`)
- **Security:** Helmet, CORS, express-rate-limit
- **Dev:** Nodemon
