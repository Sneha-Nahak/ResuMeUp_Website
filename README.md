# ResuMeUp

Build, customize, and manage professional resumes through an intuitive, template-driven interface.

🌐 **Live Demo:** https://resu-me-up-website.vercel.app

🔗 **Frontend Repository:** https://github.com/Sneha-Nahak/ResuMeUp_Website

🔗 **Backend Repository:** https://github.com/Sneha-Nahak/ResuMe_Up_Backend

---

# Overview

ResuMeUp is a full-stack MERN application designed to simplify resume creation and management. Users can create professional resumes, browse templates, manage saved resumes, and access career-focused resources through a responsive and user-friendly interface.

This repository contains the **primary web application** built with React and Vite. The backend API is maintained in a separate repository and consumed by this application.

---

# Features

## 🔐 User Authentication

- User registration and login
- Protected routes
- Session persistence

## 📄 Resume Builder

- Guided resume creation and editing
- Dynamic form-based workflow

## 🎨 Resume Templates

- Browse and apply resume templates

## 📊 User Dashboard

- Manage and organize saved resumes

## 📚 Career Resources

- Career tips
- Blog articles
- Frequently Asked Questions

## 📱 Responsive Design

- Mobile-friendly interface
- Reusable Navbar and Footer components

---

# Tech Stack

## Frontend

- React
- Vite
- React Router
- Context API
- CSS

## Backend

The backend is maintained in a separate repository and provides:

- Node.js
- Express.js
- JWT Authentication
- MongoDB & Mongoose
- REST API

### Backend Repository

https://github.com/Sneha-Nahak/ResuMe_Up_Backend

---

# Project Structure

```text
ResuMeUp_Website/
│
├── public/
│
├── src/
│   ├── assets/
│   │
│   ├── components/
│   │   ├── Footer.jsx
│   │   ├── Navbar.jsx
│   │   └── ProtectedRoute.jsx
│   │
│   ├── context/
│   │   ├── ResumeContext.jsx
│   │   └── UserContext.jsx
│   │
│   ├── pages/
│   │   ├── Blog.jsx
│   │   ├── CareerTips.jsx
│   │   ├── ContactUs.jsx
│   │   ├── Dashboard.jsx
│   │   ├── FAQ.jsx
│   │   ├── Home.jsx
│   │   ├── Login.jsx
│   │   ├── PrivacyAndPolicy.jsx
│   │   ├── Register.jsx
│   │   ├── ResumeBuilder.jsx
│   │   ├── Templates.jsx
│   │   └── TermsOfService.jsx
│   │
│   ├── styles/
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   └── main.jsx
│
├── .gitignore
├── eslint.config.js
├── index.html
├── package.json
├── package-lock.json
├── vercel.json
└── vite.config.js
```

---

# Backend Structure (Overview)

```text
ResuMe_Up_Backend/
│
├── config/
├── controllers/
├── middleware/
├── models/
├── routes/
├── server.js
└── package.json
```

For backend setup, API documentation, and deployment details, refer to:

https://github.com/Sneha-Nahak/ResuMe_Up_Backend

---

# Getting Started

## Prerequisites

- Node.js (v16 or above)
- npm

## Installation

### Clone the repository

```bash
git clone https://github.com/Sneha-Nahak/ResuMeUp_Website.git
cd ResuMeUp_Website
```

### Install dependencies

```bash
npm install
```

### Configure Environment Variables

Create a `.env` file in the project root:

```env
VITE_API_BASE_URL=YOUR_BACKEND_API_URL
```

### Start the Development Server

```bash
npm run dev
```

Open the URL displayed in the terminal (typically `http://localhost:5173`).

---

# Available Pages

| Page | Description |
|--------|-------------|
| Home | Landing page |
| Login | User authentication |
| Register | User registration |
| Dashboard | Manage saved resumes |
| ResumeBuilder | Create and edit resumes |
| Templates | Browse resume templates |
| CareerTips | Career guidance content |
| Blog | Articles and resources |
| FAQ | Frequently asked questions |
| ContactUs | User contact page |
| PrivacyAndPolicy | Privacy information |
| TermsOfService | Legal terms |

---

# Deployment

## Frontend

Hosted on:

```text
Vercel
```

## Backend

Hosted separately and connected through API endpoints.

Backend Repository:

```text
https://github.com/Sneha-Nahak/ResuMe_Up_Backend
```

---

# Roadmap

- [ ] Additional resume templates
- [ ] AI-powered resume suggestions
- [ ] Resume PDF export
- [ ] LinkedIn profile import
- [ ] Resume analytics and scoring

---

# Author

**Sneha Nahak**

Full Stack Developer | MERN Stack Developer | UI/UX Designer

GitHub:
https://github.com/Sneha-Nahak

---

# License

This project is licensed under the MIT License.