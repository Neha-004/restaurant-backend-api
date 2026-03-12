# Dining Table Backend - Food Ordering System

A Node.js + Express + MongoDB backend for a restaurant food ordering system with Role Based Access Control (RBAC).

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Running the Application](#running-the-application)
- [Seeding Database](#seeding-database)
- [API Endpoints](#api-endpoints)
- [RBAC Logic](#rbac-logic)
- [Project Structure](#project-structure)
- [Environment Variables](#environment-variables)

## Features

- **Role Based Access Control (RBAC)** with three roles:
  - ADMIN: Full access to all features
  - MANAGER: Country-specific access with limited permissions
  - MEMBER: Basic access with restrictions

- **Country-based Data Filtering**:
  - Admin can access all data
  - Managers and Members can only see data from their own country

- **JWT Authentication**
- **Restaurant & Menu Management**
- **Order Management** (Create, Checkout, Cancel)
- **Payment Method Updates** (Admin only)

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcryptjs

## Prerequisites

- Node.js (v14+)
- MongoDB (local or Atlas)
- npm or yarn

## Installation

1. Clone the repository
2. Navigate to the backend directory:
   ```bash
   cd backend
   ```

3. Install dependencies:
   ```bash
   npm install
   ```

4. Configure environment variables in `src/.env`:
   ```env
   PORT=5000
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret
   ```

## Running the Application

### Development Mode
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

The server will start on the port specified in `.env` (default: 5000)

## Seeding Database

To populate the database with sample data (users and restaurants):

```bash
npm run seed
```

This will create:
- 6 seed users (see below)
- 4 sample restaurants with menus

### Seed Users

| Name | Email | Role | Country | Password |
|------|-------|------|---------|----------|
| Nick Fury | nickfury@shield.com | ADMIN | America | password123 |
| Captain Marvel | captainmarvel@marvel.com | MANAGER | India | password123 |
| Captain America | captainamerica@marvel.com | MANAGER | America | password123 |
| Thor | thor@asgard.com | MEMBER | India | password123 |
| Thanos | thanos@marvel.com | MEMBER | India | password123 |
| Travis | travis@example.com | MEMBER | America | password123 |

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Register a new user |
| POST | `/api/auth/login` | Login and get JWT token |
| GET | `/api/auth/me` | Get current user info |

### Restaurants & Menu

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/restaurants` | Get all restaurants | ADMIN, MANAGER, MEMBER |
| GET | `/api/restaurants/:id` | Get restaurant by ID | ADMIN, MANAGER, MEMBER |
| GET | `/api/menu/:restaurantId` | Get restaurant menu | ADMIN, MANAGER, MEMBER |

### Orders

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/api/orders` | Create new order | ADMIN, MANAGER, MEMBER |
| GET | `/api/orders` | Get all orders | ADMIN, MANAGER, MEMBER |
| GET | `/api/orders/:orderId` | Get order by ID | ADMIN, MANAGER, MEMBER |
| POST | `/api/orders/checkout/:orderId` | Checkout/place order | ADMIN, MANAGER |
| DELETE | `/api/orders/:orderId` | Cancel order | ADMIN, MANAGER |
| PUT | `/api/orders/payment/:orderId` | Update payment method | ADMIN |

### Health Check

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Server health check |

## RBAC Logic

### Access Rules

| Feature | ADMIN | MANAGER | MEMBER |
|---------|-------|---------|--------|
| View restaurants & menu | ✅ | ✅ | ✅ |
| Create order | ✅ | ✅ | ✅ |
| Checkout / place order | ✅ | ✅ | ❌ |
| Cancel order | ✅ | ✅ | ❌ |
| Update payment method | ✅ | ❌ | ❌ |

### Country-Based Filtering

- **ADMIN**: Can access all data (both India and America)
- **MANAGER**: Can only access data from their assigned country
- **MEMBER**: Can only access data from their assigned country

### Middleware Implementation

The authentication middleware (`auth.middleware.js`) provides:

1. **`protect`**: Verifies JWT token and attaches user to request
2. **`authorize(...roles)`**: Restricts access based on user roles
3. **`filterByCountry`**: Filters data based on user's country

Example usage in routes:
```javascript
const { protect, authorize } = require('./middlewares/auth.middleware');

// Protect all routes
router.use(protect);

// Role-based access
router.post('/orders', authorize('ADMIN', 'MANAGER', 'MEMBER'), createOrder);
router.post('/orders/checkout/:id', authorize('ADMIN', 'MANAGER'), checkoutOrder);
router.put('/orders/payment/:id', authorize('ADMIN'), updatePaymentMethod);
```

## Project Structure

```
backend/
├── src/
│   ├── config/
│   │   └── db.js              # MongoDB connection
│   ├── controllers/
│   │   ├── auth.controllers.js    # Authentication logic
│   │   ├── booking.controllers.js # Order management
│   │   └── restaurant.controllers.js # Restaurant & menu
│   ├── middlewares/
│   │   ├── auth.middleware.js    # JWT & RBAC middleware
│   │   └── error.middleware.js   # Error handling
│   ├── models/
│   │   ├── user.model.js         # User schema
│   │   ├── booking.model.js     # Order schema
│   │   └── restaurant.model.js  # Restaurant schema
│   ├── routes/
│   │   ├── auth.routes.js       # Auth routes
│   │   ├── booking.routes.js    # Booking routes
│   │   └── restaurant.routes.js # Restaurant routes
│   ├── app.js                  # Express app setup
│   ├── server.js               # Server entry point
│   ├── seed.js                 # Database seeding script
│   └── .env                    # Environment variables
├── package.json
└── README.md
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| PORT | Server port | 5000 |
| MONGODB_URI | MongoDB connection string | mongodb://localhost:27017/dinning-table |
| JWT_SECRET | JWT signing secret | (required) |

## Response Format

All API responses follow a consistent format:

### Success Response
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { ... }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error message"
}
```

## License

MIT
