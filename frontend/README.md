# MERN Stack E-Commerce Management System

A full-stack e-commerce web application built with **MongoDB, Express.js, React, and Node.js**, featuring role-based access control (Customer & Admin), product catalog filtering, shopping cart persistence, and server-validated order placement.

## Tech Stack
* **Frontend:** React (Vite), React Router, Context API, Axios
* **Backend:** Node.js, Express.js, JWT Authentication, bcryptjs
* **Database:** MongoDB, Mongoose ODM

## Demo Credentials
* **Admin Account:** `admin@example.com` / `Admin123!`
* **Customer Account:** Register a new account via `/register`

## Local Setup Instructions

### 1. Prerequisites
* Node.js (v18+)
* MongoDB (running locally on `127.0.0.1:27017` or via MongoDB Atlas)

### 2. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Update MONGO_URI and JWT_SECRET in .env if needed
node seedAdmin.js   # Seeds the initial Admin user
npm run dev         # Starts Express API on http://localhost:5000
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev         # Starts React app on http://localhost:5173
```

## API Endpoints Summary

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new customer |
| `POST` | `/api/auth/login` | Public | Login and receive JWT |
| `GET` | `/api/auth/me` | Authenticated | Get logged-in user profile |
| `GET` | `/api/categories` | Public | List all categories |
| `POST/PUT/DELETE` | `/api/categories/:id` | Admin | Manage categories (blocks delete if products exist) |
| `GET` | `/api/products` | Public | List products (`?search=`, `?category=`, `?sort=`) |
| `POST/PUT/DELETE` | `/api/products/:id` | Admin | Create, update, or delete products |
| `POST` | `/api/orders` | Authenticated | Place order (validates stock & calculates total server-side) |
| `GET` | `/api/orders/my-orders` | Authenticated | View customer order history |
| `GET` | `/api/orders` | Admin | View all orders |
| `PUT` | `/api/orders/:id/status` | Admin | Update order status (`Pending` -> `Delivered`) |