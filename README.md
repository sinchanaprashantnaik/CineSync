# CineSync – Film Production Management Platform

CineSync is a full-stack web application designed to simplify film production management by bringing scripts, casting, shooting schedules and team coordination into a centralized workspace.

## Features

- Interactive production dashboard
- Film project management
- Script organization and editing
- Cast and character management
- Shooting schedule management
- Team task assignment and completion tracking
- Persistent database storage

## Tech Stack

- **Frontend:** React, Tailwind CSS, Vite
- **Backend:** Node.js, Express.js
- **Database:** Supabase (PostgreSQL)
- **API:** REST API
- **Version Control:** Git and GitHub

## System Architecture

React Frontend → Node.js / Express API → Supabase Database

## Running Locally

Backend:
```bash
cd backend
npm install
node server.js
```

Frontend:
```bash
cd frontend
npm install
npm run dev
```

Configure the backend `.env` file with your own Supabase project URL, secret key and port before starting the server.

## Project Status

Local functional prototype. Future improvements include user authentication, role-based access, real-time collaboration and cloud deployment.
