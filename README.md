# 🥑 MealMate – Personalized Meal Planner and Health Management System
## Day 1: Project Architecture & User Authentication Module

MealMate is a modern full-stack web application crafted to deliver personalized meal plans, nutritional tracking, and intelligent health management.

> **Architecture:** MERN-style architecture using **MySQL** as the primary relational database instead of MongoDB, Express.js backend, and React (Vite) frontend with secure HTTP-only cookies and JWT authentication.

---

## 📁 Project Architecture & Folder Structure

```
mealmate/
├── backend/
│   ├── config/
│   │   └── db.js                        # MySQL connection pool with mysql2/promise
│   ├── controllers/
│   │   └── authController.js            # Register, Login, Me, Logout business logic
│   ├── database/
│   │   ├── init-db.js                   # Automated database & table setup script
│   │   └── schema.sql                   # MySQL DDL schema script
│   ├── middleware/
│   │   ├── authMiddleware.js            # JWT verification & protected route guard
│   │   └── errorMiddleware.js           # 404 & centralized error handlers
│   ├── models/
│   │   └── userModel.js                 # Parameterized MySQL queries (findByEmail, findById, createUser)
│   ├── routes/
│   │   └── authRoutes.js                # Express REST API routes with rate-limiting
│   ├── utils/
│   │   └── generateToken.js             # JWT signing and HTTP-only cookie handlers
│   ├── validators/
│   │   └── authValidator.js             # Input validation rules & regex formatting
│   ├── .env                             # Backend environment variables
│   ├── .env.example                     # Environment template
│   ├── MealMate_Day1_Postman_Collection.json # Ready-to-import Postman collection
│   ├── package.json                     # Backend dependencies & npm scripts
│   ├── server.js                        # Express server entry point & security middlewares
│   └── test-auth-flow.js                # Automated test runner for 12 auth scenarios
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   │   ├── food-hero.svg            # Custom healthy food bowl illustration
│   │   │   └── logo.svg                 # MealMate brand icon
│   │   ├── components/
│   │   │   ├── Button.jsx               # Reusable button with loading & variants
│   │   │   ├── Footer.jsx               # Reusable footer with nutrition highlights
│   │   │   ├── InputField.jsx           # Reusable input with show/hide password & error alerts
│   │   │   ├── LoadingIndicator.jsx     # Reusable animated spinner & full-screen overlay
│   │   │   └── Navbar.jsx               # Reusable responsive navigation header
│   │   ├── context/
│   │   │   └── AuthContext.jsx          # React Context for global auth state & actions
│   │   ├── hooks/
│   │   │   └── useAuth.js               # Custom hook for consuming auth context
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx            # Protected landing page with user info & roadmap
│   │   │   ├── Login.jsx                # Responsive sign-in page
│   │   │   └── Register.jsx             # Responsive account creation page
│   │   ├── routes/
│   │   │   └── AppRoutes.jsx            # React Router DOM configuration with guards
│   │   ├── services/
│   │   │   └── api.js                   # Axios client with withCredentials: true
│   │   ├── styles/
│   │   │   ├── auth.css                 # Auth layout and card styles
│   │   │   ├── dashboard.css            # Dashboard layout and feature grid styles
│   │   │   └── global.css               # Natural green, white & cream design tokens
│   │   ├── App.jsx                      # App root component
│   │   └── main.jsx                     # Vite React entry point
│   ├── index.html                       # HTML5 template with custom fonts
│   ├── package.json                     # Frontend dependencies & scripts
│   └── vite.config.js                   # Vite configuration
│
├── .gitignore                           # Git ignore rules for node_modules, build & secrets
├── package.json                         # Root project scripts (concurrent execution)
└── README.md                            # Complete setup and execution guide
```

---

## 🛠️ Tech Stack & Dependencies

### Backend
- **Node.js** & **Express.js** (MVC architecture)
- **MySQL 8.0+** & **mysql2** (Connection pooling & parameterized queries)
- **bcryptjs** (12 salt rounds password hashing)
- **jsonwebtoken (JWT)** (Signed tokens in secure HTTP-only cookies)
- **cookie-parser** (Cookie extraction)
- **cors** (Configured for frontend origin with credentials enabled)
- **helmet** (HTTP security headers)
- **express-rate-limit** (Brute-force protection on auth endpoints)
- **dotenv** (Secure environment configuration)

### Frontend
- **React.js 18** & **Vite**
- **JavaScript (ES Modules)**
- **CSS3** (Custom natural green `#15803D`, white `#FFFFFF`, and warm cream `#FAF7F2` design system)
- **React Router DOM 6** (`ProtectedRoute` and `GuestRoute` authentication guards)
- **Axios** (Configured with `baseURL` and `withCredentials: true`)

---

## 📋 Database Setup Instructions

The database script is located at: `backend/database/schema.sql`.

### Option A: Automated CLI Setup (Recommended)
1. Open `backend/.env` and ensure `DB_PASSWORD` matches your MySQL root password:
   ```env
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_mysql_password
   DB_NAME=mealmate
   DB_PORT=3306
   ```
2. Run the initialization script from the `backend/` directory:
   ```bash
   cd backend
   npm run init-db
   ```
   This will automatically connect to MySQL, execute `CREATE DATABASE IF NOT EXISTS mealmate`, and create the `users` table.

### Option B: Manual Setup via MySQL Workbench or Terminal
Execute the SQL script located in `backend/database/schema.sql`:
```sql
CREATE DATABASE IF NOT EXISTS mealmate
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE mealmate;

CREATE TABLE IF NOT EXISTS users (
    user_id INT PRIMARY KEY AUTO_INCREMENT,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

---

## ⚙️ Environment Variables Configuration

In `backend/.env`:
```env
# Server Port & Environment
PORT=5000
NODE_ENV=development

# MySQL Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password_here
DB_NAME=mealmate
DB_PORT=3306

# JWT Secret & Cookie Configuration
JWT_SECRET=mealmate_super_secret_jwt_key_day1_auth_2026
JWT_EXPIRES_IN=7d
COOKIE_EXPIRES_DAYS=7

# Frontend Client URL (for CORS and credentials)
CLIENT_URL=http://localhost:5173
```

---

## 🚀 How to Run the Application

### 1. Install Dependencies
You can install dependencies in each directory or use the root shortcut:
```bash
# In the root folder:
npm run install-all

# Or separately:
cd backend && npm install
cd ../frontend && npm install
```

### 2. Start Backend Server
```bash
cd backend
npm run dev
```
> Backend runs at: `http://localhost:5000`

### 3. Start Frontend Client
In a separate terminal:
```bash
cd frontend
npm run dev
```
> Frontend runs at: `http://localhost:5173`

*(Optional: You can also start both simultaneously from the root `mealmate/` folder with `npm run dev`).*

### 4. Open in Browser
Visit **`http://localhost:5173`** in your browser. You will be greeted with the MealMate login/registration pages!

---

## 📡 API Endpoint Reference

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/health` | Public | Health check endpoint |
| `POST` | `/api/auth/register` | Public | Register new user with full name, email, password, confirmPassword |
| `POST` | `/api/auth/login` | Public | Authenticate user, compare bcrypt hash, issue HTTP-only JWT cookie |
| `POST` | `/api/auth/logout` | Public | Clear HTTP-only authentication cookie |
| `GET` | `/api/auth/me` | Protected | Verify JWT cookie/token and return sanitized profile (no password) |

---

## 🧪 Testing Results (Task 9 Scenarios)

The project includes an automated test suite executing all 12 scenarios:
```bash
cd backend
npm run test:auth
```

| Scenario | Tested Action | Expected Result | Status |
|---|---|---|---|
| 1 | Register a new user | Status `201 Created`, user saved in MySQL | Verified with DB |
| 2 | Register with existing email | Status `409 Conflict`, error returned | Verified with DB |
| 3 | Register with invalid email | Status `400 Bad Request`, format message | **PASSED** |
| 4 | Register with empty fields | Status `400 Bad Request`, required message | **PASSED** |
| 5 | Register with mismatched passwords | Status `400 Bad Request`, mismatch message | **PASSED** |
| 6 | Register with weak password (<8 chars) | Status `400 Bad Request`, length message | **PASSED** |
| 7 | Login with valid credentials | Status `200 OK`, HTTP-only cookie set | Verified with DB |
| 8 | Login with incorrect password | Status `401 Unauthorized`, invalid message | Verified with DB |
| 9 | Login with unregistered email | Status `401 Unauthorized`, invalid message | Verified with DB |
| 10 | Access dashboard after login (`/me`) | Status `200 OK`, user object returned | Verified with DB |
| 11 | Access dashboard without auth | Status `401 Unauthorized`, access denied | **PASSED** |
| 12 | Logout and verify session cleared | Status `200 OK`, cookie cleared | **PASSED** |

### Testing with Postman
Import the file `backend/MealMate_Day1_Postman_Collection.json` into Postman to run and test all endpoints interactively.
