# 🏨 Hotel Management System

A complete Full-Stack Hotel Management System built with modern JavaScript technologies.

## Tech Stack

- **Frontend**: Next.js 14, React 18, Tailwind CSS, Recharts, Zustand
- **Backend**: Node.js, Express.js, MongoDB (Mongoose)
- **Authentication**: JWT + bcrypt
- **Features**: Dark mode, Responsive design, PDF/Excel export

## Features

### Core Modules
- ✅ Authentication & Authorization (Admin, Manager, Receptionist roles)
- ✅ Room Management (CRUD, types, pricing, images, availability)
- ✅ Booking Management (Check-in/out, calendar, double-booking prevention)
- ✅ Customer Management (Profiles, stay history, ID proof upload)
- ✅ Staff Management (Roles, salary, schedules)
- ✅ Payment & Finance (Multiple methods, invoices, reports)
- ✅ Dashboard & Reporting (Charts, statistics, trends)

### Additional Features
- 🌙 Dark/Light mode
- 📱 Responsive design (mobile, tablet, desktop)
- 📄 PDF Invoice generation
- 📊 Excel report export
- 🔐 Role-based access control
- 📷 QR code for bookings
- 🔔 Toast notifications

## Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)

### Installation

1. Clone and install dependencies:
```bash
cd hotel-management-system
npm install
cd backend && npm install
cd ../frontend && npm install
```

2. Configure environment:
```bash
# Backend
cd backend
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret

# Frontend
cd ../frontend
cp .env.local.example .env.local
```

3. Start development servers:
```bash
# Terminal 1 - Backend
cd backend && npm run dev

# Terminal 2 - Frontend
cd frontend && npm run dev
```

4. Open http://localhost:3000

### First Time Setup
1. Click "First time? Setup admin account"
2. Create your admin account
3. Start managing your hotel!

## API Endpoints

### Authentication
- `POST /api/auth/setup` - Initial admin setup
- `POST /api/auth/login` - Login
- `POST /api/auth/register` - Register user (admin only)
- `POST /api/auth/reset-password` - Request password reset

### Rooms
- `GET /api/rooms` - List rooms (with filters)
- `POST /api/rooms` - Create room
- `PUT /api/rooms/:id` - Update room
- `DELETE /api/rooms/:id` - Delete room

### Bookings
- `GET /api/bookings` - List bookings
- `POST /api/bookings` - Create booking
- `PUT /api/bookings/:id` - Update booking
- `PUT /api/bookings/:id/checkin` - Check-in
- `PUT /api/bookings/:id/checkout` - Check-out
- `DELETE /api/bookings/:id` - Cancel booking

### Customers
- `GET /api/customers` - List customers
- `GET /api/customers/:id` - Get customer with history
- `POST /api/customers` - Create customer
- `PUT /api/customers/:id` - Update customer

### Staff
- `GET /api/staff` - List staff
- `GET /api/staff/today` - Staff working today
- `POST /api/staff` - Create staff
- `PUT /api/staff/:id` - Update staff
- `DELETE /api/staff/:id` - Deactivate staff

### Payments
- `GET /api/payments` - List payments
- `GET /api/payments/report` - Revenue report
- `POST /api/payments` - Record payment
- `GET /api/payments/invoice/:bookingId` - Download invoice PDF
- `GET /api/payments/export/excel` - Export Excel report

### Dashboard
- `GET /api/dashboard/stats` - Dashboard statistics
- `GET /api/dashboard/revenue-chart` - Revenue chart data
- `GET /api/dashboard/booking-trends` - Booking trends
- `GET /api/dashboard/room-distribution` - Room type distribution

## Project Structure

```
hotel-management-system/
├── backend/
│   ├── src/
│   │   ├── config/         # Database config
│   │   ├── middleware/     # Auth, upload middleware
│   │   ├── models/         # Mongoose models
│   │   ├── routes/         # API routes
│   │   └── server.js       # Entry point
│   ├── uploads/            # Uploaded files
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── app/            # Next.js pages
│   │   ├── components/     # React components
│   │   └── lib/            # API, store, utilities
│   └── package.json
└── README.md
```

## Payment Methods Supported
- Cash
- Card
- Mobile Banking
- Telebirr
- CBE Birr
- Abyssinia

## License
MIT
