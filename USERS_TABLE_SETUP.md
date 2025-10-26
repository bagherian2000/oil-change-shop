# Users Table Setup for Oil Change Shop

## Database Table Structure

### Users Table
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

## Backend API Endpoints

### Authentication Routes

#### POST /api/auth/register
```json
{
  "username": "string",
  "email": "string",
  "password": "string",
  "fullName": "string",
  "phone": "string",
  "role": "customer" | "admin"
}
```

#### POST /api/auth/login
```json
{
  "username": "string",
  "password": "string"
}
```

#### POST /api/auth/logout
No body required

#### GET /api/auth/me
Returns current user information

## Password Security

### Password Hashing
- Use bcrypt for password hashing
- Minimum 12 rounds for salt generation
- Never store plain text passwords

### Example Implementation (Node.js)
```javascript
const bcrypt = require('bcrypt');

// Hash password before saving
const saltRounds = 12;
const hashedPassword = await bcrypt.hash(password, saltRounds);

// Verify password during login
const isValid = await bcrypt.compare(password, hashedPassword);
```

## Session Management

### JWT Token Implementation
```javascript
const jwt = require('jsonwebtoken');

// Generate token on login
const token = jwt.sign(
  { userId: user.id, username: user.username, role: user.role },
  process.env.JWT_SECRET,
  { expiresIn: '24h' }
);

// Verify token on protected routes
const decoded = jwt.verify(token, process.env.JWT_SECRET);
```

## Database Indexes

### Recommended Indexes
```sql
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_active ON users(is_active);
```

## Sample Data

### Admin User
```sql
INSERT INTO users (username, email, password_hash, full_name, phone, role) 
VALUES ('admin', 'admin@oilshop.com', '$2b$12$...', 'مدیر سیستم', '09123456789', 'admin');
```

### Customer User
```sql
INSERT INTO users (username, email, password_hash, full_name, phone, role) 
VALUES ('customer1', 'customer@example.com', '$2b$12$...', 'مشتری نمونه', '09123456788', 'customer');
```

## Security Considerations

1. **Password Requirements**
   - Minimum 8 characters
   - At least one uppercase letter
   - At least one lowercase letter
   - At least one number
   - At least one special character

2. **Username Requirements**
   - 3-50 characters
   - Alphanumeric and underscore only
   - Case insensitive

3. **Email Validation**
   - Valid email format
   - Unique constraint
   - Optional for login (username-based login)

4. **Role-based Access Control**
   - Admin: Full access to all features
   - Customer: Limited to booking and viewing orders

## API Response Format

### Success Response
```json
{
  "success": true,
  "user": {
    "id": 1,
    "username": "user123",
    "email": "user@example.com",
    "fullName": "نام کاربر",
    "phone": "09123456789",
    "role": "customer"
  },
  "token": "jwt_token_here"
}
```

### Error Response
```json
{
  "success": false,
  "message": "خطا در ورود. نام کاربری یا رمز عبور اشتباه است.",
  "code": "INVALID_CREDENTIALS"
}
```

## Environment Variables

```env
JWT_SECRET=your_jwt_secret_key_here
DB_HOST=localhost
DB_USER=your_db_user
DB_PASSWORD=your_db_password
DB_NAME=oil_change_shop
```

## Migration Script

```sql
-- Create users table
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

-- Create indexes
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_active ON users(is_active);

-- Insert default admin user (password: admin123)
INSERT INTO users (username, email, password_hash, full_name, phone, role) 
VALUES ('admin', 'admin@oilshop.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj8J8J8J8J8J8', 'مدیر سیستم', '09123456789', 'admin');
```
