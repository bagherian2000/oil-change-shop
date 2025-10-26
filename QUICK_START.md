# 🚀 Quick Start Guide - Fix Backend Issues

## Problem
You're seeing:
- ⚠️ حالت توسعه - سرور پایگاه داده در دسترس نیست
- خطا در حذف مشتری: Delete customer failed: 500 Internal Server Error

## Solution
Start the simple backend server to fix these issues.

## Quick Start (Choose One)

### Option 1: Windows (Double-click)
1. Double-click `start-simple-backend.bat`
2. Wait for "Server running on port 5000"
3. Go back to your frontend app
4. The warning should disappear!

### Option 2: Command Line (Windows)
```cmd
cd my-app
start-simple-backend.bat
```

### Option 3: Command Line (Mac/Linux)
```bash
cd my-app
./start-simple-backend.sh
```

### Option 4: Manual Setup
```bash
cd my-app
npm install express cors bcryptjs jsonwebtoken nodemon
node simple-backend.js
```

## What This Does
- ✅ Starts a simple backend server on port 5000
- ✅ Provides authentication endpoints
- ✅ Handles all admin operations (customers, services, orders)
- ✅ No database required - uses in-memory storage
- ✅ Fixes the 500 Internal Server Error
- ✅ Removes the development mode warning

## Default Login Credentials
- **Admin**: username=`admin`, password=`admin123`
- **Customer**: username=`customer`, password=`customer123`

## Testing
1. Start the backend server
2. Go to your frontend app
3. Click "ورود / ثبت‌نام" (Login/Register)
4. Use admin credentials to test admin features
5. Try deleting a customer - it should work now!

## Server Endpoints
- Health: http://localhost:5000/api/health
- Login: POST http://localhost:5000/api/auth/login
- Register: POST http://localhost:5000/api/auth/register
- Admin Customers: GET http://localhost:5000/api/admin/customers

## Troubleshooting

### Port 5000 Already in Use
```bash
# Find process using port 5000
netstat -ano | findstr :5000

# Kill the process (replace PID with actual process ID)
taskkill /PID <PID> /F
```

### Node.js Not Installed
1. Download from https://nodejs.org/
2. Install Node.js
3. Restart your terminal
4. Run the setup again

### Still Getting Errors
1. Make sure the backend server is running
2. Check the console for "Server running on port 5000"
3. Try refreshing your frontend app
4. Check browser console for any errors

## Success Indicators
✅ Backend server shows: "Server running on port 5000"
✅ Frontend warning disappears
✅ Admin operations work without errors
✅ Customer deletion works properly

## Next Steps
Once everything is working:
1. You can use the full database setup (see BACKEND_SETUP.md)
2. Or continue with the simple backend for development
3. The simple backend is perfect for testing and development

## Need Help?
- Check the console output for error messages
- Make sure port 5000 is not blocked by firewall
- Try restarting your computer if issues persist









