# 🧠 TaskFlow – Real-Time Collaborative Task Management App

TaskFlow is a **full-stack collaborative task management platform** that enables users to create tasks, assign them to collaborators, receive real-time updates, and manage notifications seamlessly.

The application is built using **React + Vite (Frontend)** and **Node.js + Express + Prisma + PostgreSQL (Backend)**, with **JWT-based authentication stored in HTTP-only cookies** and **Socket.IO for real-time communication**.

---

## ✨ Features

- 🔐 Email + OTP based authentication
- 🍪 Secure JWT authentication using HTTP-only cookies
- 👥 Collaborator system with invite / accept / reject workflow
- 📝 Task creation, assignment, update, and deletion
- ⚡ Real-time task updates via Socket.IO
- 🔔 Real-time notifications with unread badge
- 🧠 Permission-based access (creator vs assignee)
- 📊 Advanced task filtering, sorting, and search
- 🎨 Modern UI with Tailwind CSS & Framer Motion

---

## 🗂 Project Structure
root/
│
├── backend/
│ ├── middleware/ 
│ ├── prisma/ 
│ ├── routes/ 
│ ├── utils/
│ ├── prisma.js 
│ ├── server.js 
│ └── .env
│
└── frontend/
├── src/
│ ├── api/
│ ├── components/ 
│ ├── hooks/
│ ├── pages/ 
│ └── types/
├── App.tsx
├── main.tsx
└── .env

---

## 🛠 Tech Stack

### Frontend
- React 19 + TypeScript
- Vite
- Tailwind CSS
- Framer Motion
- React Router
- Socket.IO Client

### Backend
- Node.js + Express
- Prisma ORM
- PostgreSQL
- Socket.IO
- JWT (cookie-based authentication)
- Resend (email service)

---

## ⚙️ Local Setup Instructions

### 1️⃣ Clone the Repository
```bash
git clone https://github.com/yadavkashish/task-management.git
cd taskflow


