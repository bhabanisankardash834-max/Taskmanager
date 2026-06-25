# TaskFlow - Full Stack MERN Task Manager

A complete production-ready Task Manager built with the **MERN Stack** (MongoDB, Express.js, React.js, Node.js) for the InternsElite MERN Training Program (May 2026 Batch).

---

## Features

- **JWT Authentication** — Secure register/login with bcrypt password hashing
- **Protected Routes** — All task APIs require a valid JWT token
- **Full CRUD** — Create, read, update, delete tasks
- **Task Attributes** — Title, description, priority (Low/Medium/High), due date, completion status
- **Toggle Completion** — Mark tasks done/pending with one click
- **Filters** — Filter by All / Pending / Completed / Priority
- **Search** — Search tasks by title or description
- **Sort** — Sort by Newest, Oldest, Priority, or Due Date
- **Statistics Dashboard** — Real-time count of Total, Completed, Pending, Overdue tasks
- **Overdue Detection** — Tasks past their due date are highlighted
- **Delete Completed** — Bulk delete all completed tasks
- **Responsive UI** — Works on mobile, tablet, and desktop

---

## Tech Stack

| Layer    | Technology                           |
|----------|--------------------------------------|
| Frontend | React.js, React Router v6, Axios     |
| Backend  | Node.js, Express.js                  |
| Database | MongoDB Atlas + Mongoose             |
| Auth     | JWT (jsonwebtoken) + bcryptjs        |
| Styling  | Custom CSS with CSS Variables        |
| Toasts   | react-hot-toast                      |
| Hosting  | Vercel (frontend) + Render (backend) |

---

## Project Structure

```
task-manager/
├── backend/
│   ├── models/
│   │   ├── User.js          # User schema with bcrypt password hashing
│   │   └── Task.js          # Task schema with all fields
│   ├── routes/
│   │   ├── auth.js          # Register, Login, Get Me
│   │   └── tasks.js         # Full CRUD + stats + filter/sort/search
│   ├── middleware/
│   │   ├── auth.js          # JWT verification middleware
│   │   ├── validate.js      # Input validation rules
│   │   └── errorHandler.js  # Global error handler
│   ├── server.js            # Main entry point
│   ├── .env.example         # Environment variable template
│   └── package.json
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── context/
    │   │   ├── AuthContext.js   # Global auth state (login/logout)
    │   │   └── TaskContext.js   # Global task state + API calls
    │   ├── services/
    │   │   └── api.js           # Axios instance with JWT interceptor
    │   ├── pages/
    │   │   ├── LoginPage.js
    │   │   ├── RegisterPage.js
    │   │   └── DashboardPage.js
    │   ├── components/
    │   │   ├── StatsBar.js      # 4 statistics cards
    │   │   ├── TaskFilters.js   # Filter/search/sort bar
    │   │   ├── TaskList.js      # Task list container
    │   │   ├── TaskCard.js      # Individual task card
    │   │   └── TaskModal.js     # Create/edit modal form
    │   ├── styles/
    │   │   └── global.css       # Design tokens + base styles
    │   ├── App.js               # Router + route protection
    │   └── index.js             # React entry point
    └── package.json
```

---

## Prerequisites (Install These First)

Before running this project, make sure you have the following installed:

### 1. Node.js (v18 or higher)
- Download from: https://nodejs.org
- Choose the **LTS** version
- After installing, verify in terminal:
  ```bash
  node --version    # should show v18.x.x or higher
  npm --version     # should show 9.x.x or higher
  ```

### 2. Git
- Download from: https://git-scm.com
- After installing, verify:
  ```bash
  git --version
  ```

### 3. VS Code (Recommended Editor)
- Download from: https://code.visualstudio.com
- Recommended extensions: ES7+ React Snippets, Prettier, MongoDB for VS Code

### 4. MongoDB Atlas Account (Free)
- Sign up at: https://www.mongodb.com/atlas
- No need to install anything locally — it's cloud-based

---

## Step-by-Step Setup

### STEP 1 — Get the Project Files

**Option A: If you downloaded the ZIP**
1. Extract the ZIP file
2. You will see a folder called `task-manager`
3. Open VS Code → File → Open Folder → select `task-manager`

**Option B: If you cloned from GitHub**
```bash
git clone https://github.com/YOUR_USERNAME/task-manager-mern.git
cd task-manager-mern
code .    # opens VS Code
```

---

### STEP 2 — Set Up MongoDB Atlas (Database)

You need a free cloud database. Follow these steps carefully:

1. Go to https://www.mongodb.com/atlas and **Sign Up** (free)
2. After login, click **"Build a Database"**
3. Choose **Free / Shared** tier → click **Create**
4. Select any cloud provider (AWS is fine) and region closest to you → click **Create Cluster**
5. **Create a Database User:**
   - Username: `taskuser` (or anything you like)
   - Password: create a strong password — **save this password, you'll need it**
   - Click **Create User**
6. **Allow Network Access:**
   - Click **"Add IP Address"**
   - Click **"Allow Access from Anywhere"** (for development)
   - Click **Confirm**
7. **Get the Connection String:**
   - Click **"Connect"** on your cluster
   - Choose **"Connect your application"**
   - Copy the connection string — it looks like:
     ```
     mongodb+srv://taskuser:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
     ```
   - Replace `<password>` with the password you created in step 5
   - Add the database name before `?` — change it to:
     ```
     mongodb+srv://taskuser:yourpassword@cluster0.xxxxx.mongodb.net/taskmanager?retryWrites=true&w=majority
     ```
   - **Save this full string** — this is your `MONGO_URI`

---

### STEP 3 — Configure Backend Environment Variables

The `.env` file stores your secret keys. It is **never uploaded to GitHub**.

1. Open terminal in VS Code (Terminal → New Terminal)
2. Navigate to the backend folder:
   ```bash
   cd backend
   ```
3. Create your `.env` file by copying the example:
   ```bash
   # On Mac/Linux:
   cp .env.example .env

   # On Windows (Command Prompt):
   copy .env.example .env

   # On Windows (PowerShell):
   Copy-Item .env.example .env
   ```
4. Open the `.env` file in VS Code and fill in your values:
   ```
   MONGO_URI=mongodb+srv://taskuser:yourpassword@cluster0.xxxxx.mongodb.net/taskmanager?retryWrites=true&w=majority

   JWT_SECRET=mysupers3cretkey_makethislongandrandomatl3ast32characters

   JWT_EXPIRE=7d

   PORT=5000

   NODE_ENV=development

   CLIENT_URL=http://localhost:3000
   ```

   > ⚠️ **Important Notes:**
   > - Replace `MONGO_URI` with your actual Atlas connection string from Step 2
   > - `JWT_SECRET` can be any long random string — the longer the better
   > - Never share your `.env` file or upload it to GitHub
   > - The `.gitignore` file already excludes `.env` automatically

---

### STEP 4 — Install & Run the Backend

Open a terminal and run:

```bash
# Make sure you are inside the backend folder
cd backend

# Install all dependencies listed in package.json
npm install

# Start the backend server in development mode (auto-restarts on changes)
npm run dev
```

You should see:
```
✅ MongoDB Connected Successfully
🚀 Server running on port 5000
```

If you see an error like `MongoServerError` — double-check your `MONGO_URI` in `.env`.

> **Keep this terminal open.** The backend must stay running.

---

### STEP 5 — Configure Frontend Environment Variables

1. Open a **new terminal** in VS Code (click the `+` icon in the terminal panel)
2. Navigate to the frontend folder:
   ```bash
   cd frontend
   ```
3. Create the frontend `.env` file:
   ```bash
   # On Mac/Linux:
   cp .env.example .env

   # On Windows:
   copy .env.example .env
   ```
4. Open `frontend/.env` and set:
   ```
   REACT_APP_API_URL=http://localhost:5000/api
   ```
   > This tells the React app where the backend API is running.

---

### STEP 6 — Install & Run the Frontend

In the same terminal (inside `frontend` folder):

```bash
# Install all React dependencies
npm install

# Start the React development server
npm start
```

Your browser will automatically open at:
```
http://localhost:3000
```

---

### STEP 7 — Using the App

1. **Register** — Click "Create one free" and fill in your name, email, and password
2. **Login** — Use your registered email and password
3. **Create a Task** — Click the **"+ New Task"** button
4. **Edit a Task** — Click the ✏️ pencil icon on any task card
5. **Complete a Task** — Click the checkbox on the left of the task
6. **Delete a Task** — Click the 🗑️ trash icon
7. **Filter Tasks** — Use the All / Pending / Completed tabs
8. **Search Tasks** — Type in the search bar at the top
9. **Sort Tasks** — Use the sort dropdown (Newest, Priority, Due Date)
10. **Clear Completed** — Click "🗑 Clear Completed" to bulk delete done tasks
11. **Logout** — Click "Sign Out" in the top right

---

## Running Both Servers (Summary)

You need **two terminals open** at all times:

| Terminal | Folder     | Command       | URL                         |
|----------|------------|---------------|-----------------------------|
| 1        | `backend/` | `npm run dev` | http://localhost:5000        |
| 2        | `frontend/`| `npm start`   | http://localhost:3000        |

---

## API Documentation

### Auth Endpoints (No token required)

| Method | URL                | Description              |
|--------|--------------------|--------------------------|
| POST   | /api/auth/register | Register a new user      |
| POST   | /api/auth/login    | Login and get JWT token  |
| GET    | /api/auth/me       | Get current user (token required) |

**Register Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "secret123"
}
```

**Login Request Body:**
```json
{
  "email": "john@example.com",
  "password": "secret123"
}
```

**Login Response:**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": { "id": "...", "name": "John Doe", "email": "john@example.com" }
}
```

---

### Task Endpoints (All require Authorization header)

Add this header to every task request:
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

| Method | URL                      | Description                     |
|--------|--------------------------|---------------------------------|
| GET    | /api/tasks               | Get all tasks (supports filters)|
| GET    | /api/tasks/stats         | Get task statistics             |
| GET    | /api/tasks/:id           | Get single task by ID           |
| POST   | /api/tasks               | Create a new task               |
| PUT    | /api/tasks/:id           | Update a task                   |
| PATCH  | /api/tasks/:id/toggle    | Toggle completion status        |
| DELETE | /api/tasks/:id           | Delete a single task            |
| DELETE | /api/tasks/completed/all | Delete all completed tasks      |

**Create/Update Task Body:**
```json
{
  "title": "Finish assignment",
  "description": "Complete the MERN project",
  "priority": "High",
  "dueDate": "2026-06-30"
}
```

**Filter & Search Query Parameters for GET /api/tasks:**

| Parameter | Values                               | Example                    |
|-----------|--------------------------------------|----------------------------|
| status    | all / pending / completed            | ?status=pending            |
| priority  | Low / Medium / High                  | ?priority=High             |
| search    | any text                             | ?search=meeting            |
| sort      | newest / oldest / priority / dueDate | ?sort=dueDate              |

**Combined example:**
```
GET /api/tasks?status=pending&priority=High&sort=dueDate
```

---

## Deployment Guide

### Deploy Database — MongoDB Atlas
Already done in Step 2 above. Atlas is your cloud database — no extra steps needed.

### Deploy Backend — Render (Free)

1. Push your code to GitHub (make sure `.env` is in `.gitignore`)
2. Go to https://render.com → Sign Up → **New Web Service**
3. Connect your GitHub repo
4. Configure:
   - **Root Directory:** `backend`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
5. Add Environment Variables (click "Environment" tab):
   ```
   MONGO_URI      = your MongoDB Atlas connection string
   JWT_SECRET     = your secret key
   JWT_EXPIRE     = 7d
   NODE_ENV       = production
   CLIENT_URL     = https://your-frontend.vercel.app
   ```
6. Click **Deploy** — Render gives you a URL like `https://task-manager-api.onrender.com`

### Deploy Frontend — Vercel (Free)

1. Go to https://vercel.com → Sign Up → **New Project**
2. Import your GitHub repo
3. Configure:
   - **Root Directory:** `frontend`
   - **Framework Preset:** Create React App
4. Add Environment Variable:
   ```
   REACT_APP_API_URL = https://task-manager-api.onrender.com/api
   ```
5. Click **Deploy** — Vercel gives you a URL like `https://taskflow.vercel.app`

---

## Common Errors & Fixes

| Error | Cause | Fix |
|-------|-------|-----|
| `MongoServerError: bad auth` | Wrong password in MONGO_URI | Re-check your Atlas password in `.env` |
| `ECONNREFUSED 5000` | Backend not running | Run `npm run dev` in backend folder |
| `Network Error` in browser | Frontend can't reach backend | Check `REACT_APP_API_URL` in frontend `.env` |
| `JWT malformed` | Token is corrupted | Clear browser localStorage and login again |
| `Cannot find module` | Dependencies not installed | Run `npm install` in the respective folder |
| Port 3000 already in use | Another app using port 3000 | React will ask to use another port — press Y |

---
*Built with ❤️ for InternsElite MERN Program*
