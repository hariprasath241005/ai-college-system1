# Quick Start Guide - AI College System

## System Status: OPERATIONAL ✅

Both backend and frontend servers are running and ready to use.

## Access the System

### Frontend
- **URL**: http://localhost:3000
- **Load in Browser**: Click the link above or navigate to `localhost:3000`

### Backend API
- **URL**: http://localhost:5000
- **API Endpoint**: POST to `/ai/chat` with NLP commands

## Default Login Credentials

```
Admin Account
Username: admin
Password: admin123
```

## Try These Commands

### After logging in as Admin, try:

1. **Add Study Material**
   ```
   add material "Python Fundamentals" to CSE
   ```
   Response: ✅ Material added successfully

2. **View All Materials**
   ```
   show materials
   ```
   Response: Lists all study materials in database

3. **Send Announcement**
   ```
   send notification to all "Class rescheduled to 3 PM"
   ```
   Response: ✅ Broadcasted to all users

4. **View Notifications**
   ```
   show notifications
   ```
   Response: Shows all notifications you received

## Features Available

### Admin Features
- ✅ Add study materials
- ✅ Send broadcast announcements
- ✅ View all materials and notifications
- ✅ Manage users and teachers
- ✅ Full system access

### Teacher Features
- ✅ Add study materials for courses
- ✅ Send announcements to students
- ✅ Manage student records
- ✅ View class timetables

### Student Features
- ✅ View study materials from teachers
- ✅ Receive and view announcements
- ✅ Access personal dashboard
- ✅ Chat with AI assistant

## System Architecture

```
Frontend (React on :3000)
        ↓
Axios with JWT Token
        ↓
Backend API (Express on :5000)
        ↓
MongoDB Database (localhost:27017)
```

## Commands Reference

### Material Commands
```
add material "Title" to CSE
add material "Title" to IT
show materials
show materials for CSE
```

### Notification Commands
```
send notification to all "message"
send notification to john "message"
show notifications
```

### Other Commands
```
add student john to cse
show students
show timetable for cse
mark attendance 90
get analytics
```

## Troubleshooting

### If Frontend Won't Load
- Check if Node is running: `Get-Process node`
- Check frontend port: `netstat -ano | findstr :3000`
- Restart frontend: `cd frontend && npm start`

### If Backend API Not Responding
- Check if backend is running: `Get-Process node`
- Check backend port: `netstat -ano | findstr :5000`
- Restart backend: `cd backend && npm start`

### If Database Connection Fails
- Ensure MongoDB is running
- Check connection string in `.env`
- MongoDB should be on `localhost:27017`

## Running Tests

Automated test suite:
```powershell
cd "C:\Users\HARI PRASATH\OneDrive\Desktop\Hackathon\New folder\ai-college-system1"
& './test-workflow.ps1'
```

Expected output:
```
✓ Admin Login
✓ Add Study Materials (3)
✓ List All Materials
✓ Broadcast Notification
✓ View Notifications

SYSTEM STATUS: OPERATIONAL
```

## Database Contents

Currently stored:
- 9 Study Materials
- 3 Notifications
- 1 Admin User
- Multiple test records

## Next Steps

1. Open http://localhost:3000 in your browser
2. Login with admin/admin123
3. Try adding a material via the UI
4. Test sending a notification
5. Create a teacher account via chat: `create teacher alice`
6. Create a student account

## Support & Documentation

- **README.md** - Full feature documentation
- **IMPLEMENTATION_SUMMARY.md** - Complete implementation details
- **FEATURES_CHECKLIST.md** - All features listed
- **PROJECT_FILES_SUMMARY.md** - File changes made

## System Information

- **Backend Framework**: Express.js
- **Frontend Framework**: React 18+
- **Database**: MongoDB
- **Authentication**: JWT + bcryptjs
- **NLP Engine**: Natural.js + Compromise.js
- **API Port**: 5000
- **Frontend Port**: 3000

## Current Session Status

```
Backend Process: PID 27808 ✓
Frontend Process: PID 30412 ✓
Database: Connected ✓
API: Responsive ✓
Frontend: Running ✓

Overall Status: FULLY OPERATIONAL ✓
```

## Tips for Best Experience

1. Use Chrome/Firefox for best compatibility
2. Keep browser dev tools open for debugging (F12)
3. Check backend console for detailed logs
4. Refresh React app if not seeing updates (Ctrl+F5)
5. Ensure MongoDB is running before starting services

---

**System Version**: 1.0 Production
**Build Date**: Current Session  
**Status**: Ready for Use ✅
**Support**: Check logs and documentation
