# Quick Start Guide

## One-Command Setup (Windows PowerShell)

### Backend
```powershell
cd backend; npm install; npm start
```

### Frontend (in new terminal)
```powershell
cd frontend; npm install; npm start
```

## Environment Setup Checklist

- [ ] Copy `.env` template to backend/.env
- [ ] Set GEMINI_API_KEY (from https://makersuite.google.com)
- [ ] Set EMAIL_USER and EMAIL_PASSWORD (Gmail credentials)
- [ ] Ensure MongoDB is running
- [ ] Create frontend/.env with REACT_APP_API_URL

## Common Commands

```bash
# Backend
npm install                 # Install dependencies
npm start                  # Start server
npm run dev               # Start with nodemon (if installed)

# Frontend  
npm install                # Install dependencies
npm start                 # Start dev server
npm run build             # Build for production
```

## API Test Examples

```bash
# Start the backend first, then run these:

# Add a student
curl -X POST http://localhost:5000/ai/chat \
  -H "Content-Type: application/json" \
  -d "{\"message\": \"Add student Alice to CSE\"}"

# View all students
curl -X POST http://localhost:5000/ai/chat \
  -H "Content-Type: application/json" \
  -d "{\"message\": \"Show students\"}"

# Get attendance analytics
curl http://localhost:5000/ai/analytics/attendance

# Get timetable
curl http://localhost:5000/ai/timetable/CSE
```

## Debug Tips

- Check server console for error logs
- Verify MongoDB connection message: "MongoDB Connected"
- Check browser console (F12) for frontend errors
- Verify API URL in frontend/.env matches backend port
- Use Postman to test API endpoints

## Current Issues & Fixes

### Issue: aiParser.js not being used
**Fixed**: Updated aiController.js to use parseCommand from aiParser.js

### Issue: Hardcoded email credentials
**Fixed**: Moved to environment variables (EMAIL_USER, EMAIL_PASSWORD)

### Issue: timetableController.js syntax error
**Fixed**: Removed router code from inside the function

### Issue: aiController naive string parsing
**Fixed**: Now uses AI-powered command parsing for better accuracy

### Issue: No error handling
**Fixed**: Added try-catch blocks throughout

### Issue: No frontend UI feedback
**Fixed**: Added loading states, error messages, and message history

## Project Ports

- Backend API: http://localhost:5000
- Frontend App: http://localhost:3000
- MongoDB: mongodb://127.0.0.1:27017

## Available Dashboards

- Admin: http://localhost:3000/admin
- Teacher: http://localhost:3000/teacher
- Student: http://localhost:3000/student
- Home: http://localhost:3000 (default)

## File Structure Overview

```
Backend Routes:
✓ POST /ai/chat              - Process AI commands
✓ GET /ai/analytics/attendance - View analytics
✓ GET /ai/timetable/:course  - Get timetable

Controller Functions:
✓ aiController.processCommand     - Main command handler
✓ aiParser.parseCommand          - AI-powered parsing
✓ analyticsController.attendanceAnalytics - Stats
✓ timetableController.generateTimetable   - Schedule
✓ emailController.sendParentEmail - Alerts

React Pages:
✓ / (HomePage)     - Role selection
✓ /admin          - Admin dashboard
✓ /teacher        - Teacher dashboard
✓ /student        - Student dashboard
```

## Performance Tips

1. **Database**: Add indexes for frequently queried fields
2. **Frontend**: Implement pagination for large student lists
3. **API**: Add rate limiting for production
4. **Cache**: Cache timetables as they don't change frequently

## Security Checklist

- [ ] Never commit .env files with real credentials
- [ ] Use environment variables for sensitive data
- [ ] Add authentication middleware (coming soon)
- [ ] Validate all user inputs
- [ ] Sanitize database queries
- [ ] Add HTTPS in production
- [ ] Implement rate limiting
- [ ] Add CORS whitelist for production

## Next Steps for Enhancement

1. Add user authentication (JWT)
2. Add database migrations
3. Add unit tests
4. Add API documentation (Swagger/OpenAPI)
5. Implement marks management system
6. Add real-time notifications (Socket.io)
7. Create admin user management

---
Happy Coding! 🚀
