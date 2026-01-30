# 📇 Contact Management System – Full Stack Application

A **full-stack Contact Management System** built using **Angular (Standalone Components)** for the frontend and **Node.js + Express + MySQL** for the backend.  
The application supports **JWT authentication**, **role-based access (Admin/User)**, **secure CRUD operations**, **search, sorting, and pagination**, and **SQL-injection protection**.

---

## 🚀 Features

### 🔐 Authentication & Authorization
- User **Register / Login**
- **JWT-based authentication**
- **Role-based access**
  - **USER** → Can create & update contacts
  - **ADMIN** → Can delete contacts

---

### 📇 Contact Management
- Add new contacts
- Edit existing contacts
- Delete contacts (Admin only)
- View contacts in a modern card-based UI

---

### 🔍 Search, Sort & Pagination
- Search contacts by **name, email, or phone**
- Sort by:
  - Name
  - Created Date
- **Server-side pagination**
  - Fetches only **10 contacts at a time**
  - Improves performance for large datasets

---

### 🛡️ Security
- Input validation on **Frontend + Backend**
- SQL Injection prevention
- Password hashing using **bcrypt**
- JWT token stored securely
- Email restricted to **Gmail only**
- Indian phone number validation
- Blocking SQL keywords in user input

---

## 🧰 Tech Stack

### Frontend
- Angular (Standalone Components)
- TypeScript
- Reactive Forms
- Bootstrap + Tailwind CSS
- RxJS

### Backend
- Node.js
- Express.js
- MySQL
- JWT (jsonwebtoken)
- bcrypt
- dotenv

---

## ⚙️ Installation & Setup

### 1️⃣ Clone the repository
```bash
git clone https://github.com/manish25Coder/Contact-Management-System-Full-Stack-.git

npm install

---
