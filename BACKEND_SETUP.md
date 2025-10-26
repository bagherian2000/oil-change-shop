# Backend Server Setup Guide

## Quick Start (Node.js + Express)

### 1. Create Backend Directory
```bash
mkdir oil-change-backend
cd oil-change-backend
```

### 2. Initialize Node.js Project
```bash
npm init -y
```

### 3. Install Dependencies
```bash
npm install express cors dotenv bcryptjs jsonwebtoken mysql2
npm install -D nodemon
```

### 4. Create Server Structure
```
oil-change-backend/
├── server.js
├── config/
│   └── database.js
├── routes/
│   ├── auth.js
│   ├── services.js
│   ├── orders.js
│   └── customers.js
├── middleware/
│   └── auth.js
├── models/
│   └── User.js
└── .env
```

### 5. Create server.js
```javascript
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/services', require('./routes/services'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/customers', require('./routes/customers'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
```

### 6. Create .env file
```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=oil_change_shop
JWT_SECRET=your_jwt_secret_key_here
```

### 7. Create config/database.js
```javascript
const mysql = require('mysql2');
const dotenv = require('dotenv');

dotenv.config();

const db = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME
});

db.connect((err) => {
  if (err) {
    console.error('Database connection failed:', err);
  } else {
    console.log('Database connected successfully');
  }
});

module.exports = db;
```

### 8. Create routes/auth.js
```javascript
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/database');

const router = express.Router();

// Register
router.post('/register', async (req, res) => {
  try {
    const { username, email, password, fullName, phone, role } = req.body;
    
    // Check if user exists
    const [existingUser] = await db.promise().query(
      'SELECT * FROM users WHERE username = ? OR email = ?',
      [username, email]
    );
    
    if (existingUser.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'کاربر با این نام کاربری یا ایمیل قبلاً ثبت شده است'
      });
    }
    
    // Hash password
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    
    // Insert user
    const [result] = await db.promise().query(
      'INSERT INTO users (username, email, password_hash, full_name, phone, role) VALUES (?, ?, ?, ?, ?, ?)',
      [username, email, password_hash, full_name, phone, role || 'customer']
    );
    
    const userId = result.insertId;
    
    // Get user data (without password)
    const [userData] = await db.promise().query(
      'SELECT id, username, email, full_name, phone, role FROM users WHERE id = ?',
      [userId]
    );
    
    // Generate JWT token
    const token = jwt.sign(
      { userId: userId, username: username, role: role || 'customer' },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );
    
    res.json({
      success: true,
      user: userData[0],
      token: token,
      message: 'ثبت‌نام موفق'
    });
    
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'خطا در ثبت‌نام'
    });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    // Find user
    const [users] = await db.promise().query(
      'SELECT * FROM users WHERE username = ? AND is_active = 1',
      [username]
    );
    
    if (users.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'نام کاربری یا رمز عبور اشتباه است'
      });
    }
    
    const user = users[0];
    
    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password_hash);
    
    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        message: 'نام کاربری یا رمز عبور اشتباه است'
      });
    }
    
    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id, username: user.username, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );
    
    // Return user data (without password)
    const userData = {
      id: user.id,
      username: user.username,
      email: user.email,
      fullName: user.full_name,
      phone: user.phone,
      role: user.role
    };
    
    res.json({
      success: true,
      user: userData,
      token: token,
      message: 'ورود موفق'
    });
    
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'خطا در ورود'
    });
  }
});

// Get current user
router.get('/me', (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'توکن احراز هویت یافت نشد'
    });
  }
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    db.query(
      'SELECT id, username, email, full_name, phone, role FROM users WHERE id = ?',
      [decoded.userId],
      (err, results) => {
        if (err) {
          return res.status(500).json({
            success: false,
            message: 'خطا در دریافت اطلاعات کاربر'
          });
        }
        
        if (results.length === 0) {
          return res.status(404).json({
            success: false,
            message: 'کاربر یافت نشد'
          });
        }
        
        res.json({
          success: true,
          user: results[0]
        });
      }
    );
  } catch (error) {
    res.status(401).json({
      success: false,
      message: 'توکن نامعتبر است'
    });
  }
});

// Logout
router.post('/logout', (req, res) => {
  res.json({
    success: true,
    message: 'خروج موفق'
  });
});

module.exports = router;
```

### 9. Create middleware/auth.js
```javascript
const jwt = require('jsonwebtoken');

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'توکن احراز هویت یافت نشد'
    });
  }
  
  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({
        success: false,
        message: 'توکن نامعتبر است'
      });
    }
    req.user = user;
    next();
  });
};

module.exports = { authenticateToken };
```

### 10. Update package.json
```json
{
  "name": "oil-change-backend",
  "version": "1.0.0",
  "description": "Backend server for oil change shop",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
  },
  "dependencies": {
    "express": "^4.18.2",
    "cors": "^2.8.5",
    "dotenv": "^16.3.1",
    "bcryptjs": "^2.4.3",
    "jsonwebtoken": "^9.0.2",
    "mysql2": "^3.6.0"
  },
  "devDependencies": {
    "nodemon": "^3.0.1"
  }
}
```

## Database Setup

### 1. Create Database
```sql
CREATE DATABASE oil_change_shop;
USE oil_change_shop;
```

### 2. Create Users Table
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

### 3. Create Indexes
```sql
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
```

### 4. Insert Default Admin User
```sql
INSERT INTO users (username, email, password_hash, full_name, phone, role) 
VALUES ('admin', 'admin@oilshop.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj8J8J8J8J8J8', 'مدیر سیستم', '09123456789', 'admin');
```

## Running the Server

### Development Mode
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

## Testing the API

### 1. Test Health Check
```bash
curl http://localhost:5000/api/health
```

### 2. Test Registration
```bash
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
```

### 3. Test Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "password": "admin123"
  }'
```

## Troubleshooting

### Common Issues

1. **Database Connection Error**
   - Check MySQL is running
   - Verify database credentials in .env
   - Ensure database exists

2. **Port Already in Use**
   - Change PORT in .env file
   - Kill existing process: `lsof -ti:5000 | xargs kill`

3. **JWT Secret Error**
   - Set JWT_SECRET in .env file
   - Use a strong, random secret key

4. **CORS Issues**
   - Ensure CORS is enabled in server.js
   - Check frontend URL matches backend CORS settings

### Environment Variables
```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=oil_change_shop
JWT_SECRET=your_very_strong_jwt_secret_key_here
```

## Quick Start Commands

```bash
# 1. Create and setup backend
mkdir oil-change-backend && cd oil-change-backend
npm init -y
npm install express cors dotenv bcryptjs jsonwebtoken mysql2
npm install -D nodemon

# 2. Create the files (copy from above)
# 3. Setup database (run SQL commands)
# 4. Start server
npm run dev
```

The server will run on `http://localhost:5000` and the development warning will disappear! 🚀
