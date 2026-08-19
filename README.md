# Trajectory Student Portal — Full Stack Demo

Complete local student academic portal with React + Vite frontend and Express backend.

## Included
- Student / Faculty / Admin login
- JWT authentication
- Persistent local JSON data store
- Dashboard
- Attendance + bunk calculator
- Grades + SGPA/CGPA
- Courses
- Timetable
- Assignments + file submission
- Examinations
- Notices
- Academic report + PDF download
- Study sessions
- Notifications
- Local rule-based AI academic assistant
- Faculty tools
- Admin tools

## Demo accounts
Student: student@trajectory.local / student123
Faculty: faculty@trajectory.local / faculty123
Admin: admin@trajectory.local / admin123

## Run backend
```powershell
cd server
npm install
npm run dev
```
Backend: http://localhost:5000

## Run frontend (second terminal)
```powershell
cd trajectory-portal
npm install
npm run dev
```
Frontend: http://localhost:5173

The backend creates `server/data/db.json` automatically. No PostgreSQL setup is needed for this version.
