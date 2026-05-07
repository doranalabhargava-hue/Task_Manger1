TeamTaskManager - Full-Stack Web Application
=============================================

OVERVIEW
--------
A full-stack team task management web application with role-based access control (Admin/Member),
project management, task tracking, and real-time status updates.

TECH STACK
----------
Frontend:
- React 18 + React Router v6
- Vite (build tool)
- Axios (HTTP client)
- Custom CSS (no UI framework - built from scratch)

Backend:
- Node.js + Express.js
- SQLite (via better-sqlite3)
- JWT Authentication
- bcryptjs (password hashing)

Deployment:
- Railway (full-stack deployment)

KEY FEATURES
------------
1. Authentication (Signup/Login) with JWT
2. Role-based access: Admin and Member roles
3. Project Management: Create, view, delete projects (Admin only creates/deletes)
4. Task Management: Create, assign, edit, delete tasks with Kanban board view
5. Task Status Tracking: Todo → In Progress → Done
6. Task Priority: Low, Medium, High
7. Due Date with overdue detection
8. Dashboard with stats: Total tasks, In Progress, Completed, Overdue
9. My Tasks view: All tasks assigned to current user
10. Project progress tracking (progress bar per project)
11. Member management: Add users to projects

DATABASE SCHEMA
---------------
- users (id, name, email, password, role, created_at)
- projects (id, name, description, owner_id, created_at)
- project_members (id, project_id, user_id, role)
- tasks (id, title, description, project_id, assigned_to, created_by, status, priority, due_date, created_at, updated_at)

API ENDPOINTS
-------------
POST   /api/auth/signup       - Create account
POST   /api/auth/login        - Login
GET    /api/auth/me           - Get current user

GET    /api/projects          - List user's projects
POST   /api/projects          - Create project (admin)
GET    /api/projects/:id      - Get project + members
POST   /api/projects/:id/members - Add member (admin)
DELETE /api/projects/:id      - Delete project (admin)

GET    /api/tasks/project/:id - Get tasks for project
GET    /api/tasks/my          - Get my assigned tasks
GET    /api/tasks/stats       - Dashboard statistics
POST   /api/tasks             - Create task
PUT    /api/tasks/:id         - Update task
PATCH  /api/tasks/:id/status  - Update status only
DELETE /api/tasks/:id         - Delete task

GET    /api/users             - List all users

LOCAL SETUP
-----------
1. Install dependencies:
   cd backend && npm install
   cd ../frontend && npm install

2. Run backend (port 5000):
   cd backend && node server.js

3. Run frontend (port 5173):
   cd frontend && npm run dev

4. Open http://localhost:5173

DEPLOYMENT TO RAILWAY
---------------------
1. Push code to GitHub
2. Go to railway.app → New Project → Deploy from GitHub
3. Select the repository
4. Railway auto-detects and deploys using nixpacks.toml
5. No environment variables needed (uses defaults)
6. App will be live at your Railway URL

TEST ACCOUNTS
-------------
Sign up with any email. First user who signs up as "admin" role gets full access.
- Admin: can create/delete projects, add members, manage all tasks
- Member: can view assigned projects, create/update tasks, change task status
