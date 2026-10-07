# 📋 Attendance ERP System

A full-stack, responsive Attendance ERP web application built with **React**, **Node.js/Express**, and **MongoDB Atlas**.

## Features

- 🔐 **Authentication** — JWT-based login with role-based access (Admin, Teacher, Student)
- 📊 **Dashboard** — Role-specific stats, charts, and activity overview
- ✅ **Mark Attendance** — Bulk mark attendance by department and date
- 📋 **Attendance Records** — Filter and view records with search, date range, department filters
- 📈 **Reports** — Attendance trends, department-wise and student-wise analytics
- 👥 **User Management** — Admin CRUD for students, teachers, admins
- 🏢 **Department Management** — Create and manage departments
- 📱 **Fully Responsive** — Mobile, tablet, desktop, and iOS Safari compatible

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, React Router, Recharts, React Icons |
| Backend | Node.js, Express.js, Mongoose, JWT, bcryptjs |
| Database | MongoDB Atlas |

## Quick Start

### Prerequisites

- [Node.js](https://nodejs.org/) v18+ installed
- MongoDB Atlas account (connection string already configured)

### 1. Install Backend Dependencies

```bash
cd D:\attendence\server
npm install
```

### 2. Install Frontend Dependencies

```bash
cd D:\attendence\client
npm install
```

### 3. Configure Environment

Edit `server/.env` and replace `<db_username>` with your actual MongoDB Atlas username:

```
MONGO_URI=mongodb+srv://YOUR_USERNAME:NRszPRy2rRyZan71@cluster0.ottzqnl.mongodb.net/attendance_erp
```

### 4. Seed Demo Data (Optional)

```bash
cd D:\attendence\server
npm run seed
```

This creates:
- **Admin**: admin@erp.com / admin123
- **2 Teachers** and **6 Students** across 3 departments
- **30 days** of sample attendance data

### 5. Run the Application

**Backend** (Terminal 1):
```bash
cd D:\attendence\server
npm run dev
```

**Frontend** (Terminal 2):
```bash
cd D:\attendence\client
npm run dev
```

Open **http://localhost:5173** in your browser.

## API Endpoints

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| POST | /api/auth/login | Login | Public |
| POST | /api/auth/register | Register user | Admin |
| GET | /api/auth/me | Current user | Protected |
| GET | /api/users | List users | Protected |
| GET | /api/departments | List departments | Protected |
| POST | /api/attendance | Mark attendance | Teacher/Admin |
| GET | /api/attendance | Get records | Protected |
| GET | /api/attendance/report | Get report stats | Teacher/Admin |

## Default Login Credentials

After seeding:

| Role | Email | Password |
|---|---|---|
| Admin | admin@erp.com | admin123 |

## Project Structure

```
D:\attendence\
├── server/          # Express.js backend
│   ├── config/      # Database connection
│   ├── controllers/ # Route handlers
│   ├── middleware/   # Auth middleware
│   ├── models/      # Mongoose schemas
│   ├── routes/      # API routes
│   ├── seed.js      # Database seeder
│   └── server.js    # Entry point
├── client/          # React frontend
│   ├── src/
│   │   ├── components/  # Sidebar, Navbar, ProtectedRoute
│   │   ├── context/     # Auth context
│   │   ├── pages/       # All page components
│   │   ├── utils/       # Axios API helper
│   │   ├── App.jsx      # Main app + routing
│   │   ├── main.jsx     # Entry point
│   │   └── index.css    # Global responsive CSS
│   └── index.html
└── README.md
```
