# 🏥 Hospital Management System (HMS)

A modern, full-stack Hospital Management System built with the **MERN Stack** — featuring Admin, Doctor, and Patient portals with real-time notifications, online payments, and a beautiful responsive UI.

---

## 🚀 Tech Stack

| Layer       | Technology                          |
|-------------|-------------------------------------|
| Frontend    | React 18 + Vite + Tailwind CSS      |
| Backend     | Node.js + Express.js                |
| Database    | MongoDB + Mongoose                  |
| Auth        | JWT + Role-Based Access Control     |
| Realtime    | Socket.io                           |
| Payments    | Stripe                              |
| File Upload | Multer + Cloudinary                 |
| Email       | Nodemailer                          |
| Charts      | Chart.js + react-chartjs-2          |

---

## 📁 Project Structure

```
hospital-management-system/
├── client/                  # React + Vite Frontend
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── context/         # Auth & Theme context
│   │   ├── layouts/         # Admin, Doctor, Patient layouts
│   │   ├── pages/           # All page components
│   │   │   ├── admin/       # Admin pages
│   │   │   ├── doctor/      # Doctor pages
│   │   │   ├── patient/     # Patient pages
│   │   │   ├── auth/        # Login, Register, etc.
│   │   │   └── landing/     # Landing page
│   │   ├── routes/          # Protected route component
│   │   ├── services/        # Axios API service
│   │   └── utils/           # Helper utilities
│   └── package.json
│
└── server/                  # Node.js + Express Backend
    ├── config/              # DB + Cloudinary config
    ├── controllers/         # Route controllers
    ├── middleware/          # Auth + error middleware
    ├── models/              # MongoDB schemas
    ├── routes/              # API routes
    ├── utils/               # JWT, email, seeder
    └── server.js            # Entry point
```

---

## ⚡ Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- npm or yarn

### 1. Clone & Install

```bash
# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### 2. Environment Setup

```bash
# Copy and edit the env file
cd server
cp .env.example .env
# Edit .env with your MongoDB URI, JWT secret, Cloudinary & Stripe keys
```

### 3. Seed the Database

```bash
cd server
npm run seed
```

### 4. Run the App

```bash
# Terminal 1 — Backend
cd server
npm run dev

# Terminal 2 — Frontend
cd client
npm run dev
```

Visit: **http://localhost:5173**

---

## 🔑 Demo Credentials

| Role    | Email               | Password   |
|---------|---------------------|------------|
| Admin   | admin@hms.com       | admin123   |
| Doctor  | doctor@hms.com      | doctor123  |
| Patient | patient@hms.com     | patient123 |

---

## ✨ Features

### 👑 Admin
- Dashboard with statistics & charts
- Doctor management (Add/Edit/Delete)
- Patient management
- Appointment management (Approve/Reject/Reschedule)
- Department management
- Payment overview
- Revenue reports & analytics

### 🩺 Doctor
- Personal dashboard
- Appointment management (Accept/Reject/Complete)
- Patient records & medical history
- Prescription creation with medicines
- Availability schedule management
- Profile with qualifications

### 🧑‍⚕️ Patient
- Doctor search & filtering by department
- 3-step appointment booking
- Appointment history & cancellation
- Medical history & prescriptions
- Payment history
- Profile management

### 🌐 Landing Page
- Modern hero section with CTAs
- Departments showcase
- Featured doctors
- Patient testimonials
- Contact form
- Responsive navigation

### 🔧 Technical
- JWT authentication + refresh
- Role-based authorization
- Real-time notifications (Socket.io)
- Dark / Light mode
- Cloudinary image uploads
- Stripe payment integration
- Email notifications (Nodemailer)
- Database seeder

---

## 🌍 API Endpoints

| Method | Endpoint                        | Description          | Access       |
|--------|---------------------------------|----------------------|--------------|
| POST   | /api/auth/register              | Patient registration | Public       |
| POST   | /api/auth/login                 | Login                | Public       |
| GET    | /api/auth/me                    | Get current user     | Protected    |
| GET    | /api/admin/dashboard            | Admin stats          | Admin        |
| GET    | /api/doctors                    | List all doctors     | Public       |
| POST   | /api/doctors                    | Add doctor           | Admin        |
| GET    | /api/appointments/my            | My appointments      | Auth         |
| POST   | /api/appointments               | Book appointment     | Patient      |
| PUT    | /api/appointments/:id/status    | Update status        | Admin/Doctor |
| GET    | /api/departments                | All departments      | Public       |
| POST   | /api/prescriptions              | Create prescription  | Doctor       |
| GET    | /api/notifications              | My notifications     | Auth         |

---

## 📝 License

MIT © 2024 HMS Hospital
