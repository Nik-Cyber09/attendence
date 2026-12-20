# 📋 Attendance ERP System

A full-stack, responsive Attendance ERP web application built with **React**, **Node.js/Express**, and **MongoDB Atlas**.

## Features

- 🔐 **Authentication & Authorization** — JWT-based authentication with role-based access control (Admin, Teacher, Student).
- ⚡ **One-Click Demo Login** — Instant quick-fill login buttons for Admin, Teacher, and Student on the login screen.
- 📊 **Dynamic Dashboard**:
  - **Admin / Teacher**: Institute-wide KPIs (Students, Teachers, Today's Attendance %, Departments), 7-day trend chart, recent activity logs, and quick action cards.
  - **Student**: Personal attendance rate, 75% exam eligibility warning badge, status distribution bar chart, and personal attendance history.
- ✅ **Mark Attendance (Roll Call)**:
  - Bulk mark attendance by department and date with real-time counters (Present, Late, Absent, Rate).
  - Quick action buttons ("Mark All Present", "Mark All Late", "Mark All Absent").
  - Auto-prefill existing attendance when editing previously recorded dates.
  - Individual student remarks.
- 📋 **Attendance Records**:
  - Filter by date range, department, status (Present, Late, Absent), and search by student name or roll number.
  - In-row quick edit and delete modal for teachers and admins.
  - **CSV Export** button to download attendance records.
  - Pagination controls.
- 📈 **Reports & Analytics**:
  - Timeframe presets (All Time, Today, Last 7 Days, Last 30 Days, This Month) and custom date ranges.
  - Department comparison stacked bar chart.
  - Student attendance breakdown table with exam eligibility indicators and **Defaulters (<75%)** filter.
  - **CSV Export** button for analytics reports.
- 👥 **User Management**:
  - Admin CRUD for students, teachers, and admins.
  - Filter tabs (All, Students, Teachers, Admins) and search bar.
  - In-page modals to add new users, update user info (including roll number), and reset passwords.
- 🏢 **Department Management**:
  - Create, view, edit, and safely delete departments with active student enrollment counts.
- 🔔 **Toast Notifications** — Instant feedback using `react-toastify`.
- 📱 **Fully Responsive Layout** — Mobile drawer sidebar, tablet-friendly grid, desktop layout, and iOS Safari compatibility.

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 18, Vite, React Router DOM, Recharts, React Icons, React-Toastify, Axios |
| **Backend** | Node.js, Express.js, Mongoose, JWT, bcryptjs, CORS, Dotenv |
| **Database** | MongoDB Atlas (Cloud) |

---

## Default Login Credentials

Use the one-click demo buttons on the login page or enter these credentials:

| Role | Email | Password | Access / Permissions |
|---|---|---|---|
| 👑 **Admin** | `admin@erp.com` | `admin123` | Full access (Users, Departments, Attendance, Reports, Dashboard) |
| 👨‍🏫 **Teacher** | `csteacher@erp.com` | `password123` | Mark Attendance, Records, Reports, Dashboard |
| 👨‍🏫 **Teacher** | `ecteacher@erp.com` | `password123` | Mark Attendance, Records, Reports, Dashboard |
| 🎓 **Student** | `scs1@erp.com` | `password123` | Student Dashboard (Personal attendance %, eligibility, records) |
| 🎓 **Student** | `scs2@erp.com` | `password123` | Student Dashboard (Personal attendance %, eligibility, records) |
| 🎓 **Student** | `sec1@erp.com` | `password123` | Student Dashboard (Personal attendance %, eligibility, records) |

---

## Quick Start

### 1. Database Seeding (Pre-configured)

The MongoDB Atlas connection is configured in `server/.env`. To reset or seed the demo data (departments, admin, teachers, students, and 30 days of normalized attendance):

```bash
cd D:\attendence\server
npm run seed
```

### 2. Run Backend Server

Open Terminal 1:
```bash
cd D:\attendence\server
npm run dev
```
Backend will start on **http://localhost:5000**.

### 3. Run Frontend Development Server

Open Terminal 2:
```bash
cd D:\attendence\client
npm run dev
```
Open **http://localhost:5173** in your web browser.

---

## Production Build & Run

To build and serve the client statically through the Express backend:

```bash
cd D:\attendence\client
npm run build
cd ..
npm start
```
Open **http://localhost:5000**.
