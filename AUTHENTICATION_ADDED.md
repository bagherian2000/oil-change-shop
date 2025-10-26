# ✅ Authentication Routes Added to server.js

## What I Added

### 1. Dependencies
- **bcryptjs**: For password hashing
- **jsonwebtoken**: For JWT token generation
- Both are already in your package.json

### 2. Authentication Middleware
```javascript
const authenticateToken = (req, res, next) => {
    // JWT token verification middleware
}
```

### 3. Authentication Routes Added

#### POST /api/auth/register
- **Purpose**: Register new users
- **Body**: `{ username, email, password, fullName, phone, role }`
- **Response**: User data + JWT token

#### POST /api/auth/login
- **Purpose**: Login existing users
- **Body**: `{ username, password }`
- **Response**: User data + JWT token

#### GET /api/auth/me
- **Purpose**: Get current user info
- **Headers**: `Authorization: Bearer <token>`
- **Response**: Current user data

#### POST /api/auth/logout
- **Purpose**: Logout user
- **Response**: Success message

## How to Use

### 1. Start the Server
```bash
# Windows
start-server.bat

# Or manually
node server.js
```

### 2. Test Authentication
```bash
# Test registration
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "password123",
    "fullName": "کاربر تست",
    "phone": "09123456789",
    "role": "customer"
  }'

# Test login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "password": "password123"
  }'
```

### 3. Frontend Integration
Your frontend should now work with:
- ✅ Login/Register forms
- ✅ JWT token authentication
- ✅ User session management
- ✅ Role-based access control

## Database Requirements

Make sure your database has the `users` table:
```sql
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100),
    phone VARCHAR(20),
    role ENUM('customer', 'admin') DEFAULT 'customer',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

## Security Features
- ✅ Password hashing with bcrypt (12 rounds)
- ✅ JWT tokens with expiration (24 hours)
- ✅ SQL injection protection
- ✅ Input validation
- ✅ Error handling

## Next Steps
1. **Start the server**: Run `start-server.bat`
2. **Test the endpoints**: Use the curl commands above
3. **Frontend should work**: Your app should now authenticate properly
4. **No more errors**: The 500 errors should be resolved

## Troubleshooting
- **Port 5000 in use**: Kill existing process or change port
- **Database errors**: Check your database connection
- **JWT errors**: Make sure JWT_SECRET is set in environment

Your server.js now has complete authentication functionality! 🚀









