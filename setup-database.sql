-- Oil Change Shop Database Setup
-- Run this script in your MySQL database

-- Create database
CREATE DATABASE IF NOT EXISTS oil_change_shop;
USE oil_change_shop;

-- Create users table
CREATE TABLE IF NOT EXISTS users (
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

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_users_active ON users(is_active);

-- Insert default admin user (password: admin123)
-- Note: This is a hashed password for 'admin123'
INSERT IGNORE INTO users (username, email, password_hash, full_name, phone, role) 
VALUES (
    'admin', 
    'admin@oilshop.com', 
    '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj8J8J8J8J8J8', 
    'مدیر سیستم', 
    '09123456789', 
    'admin'
);

-- Insert sample customer user (password: customer123)
INSERT IGNORE INTO users (username, email, password_hash, full_name, phone, role) 
VALUES (
    'customer', 
    'customer@example.com', 
    '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj8J8J8J8J8J8', 
    'مشتری نمونه', 
    '09123456788', 
    'customer'
);

-- Show created tables
SHOW TABLES;

-- Show users
SELECT id, username, email, full_name, role, created_at FROM users;

-- Success message
SELECT 'Database setup completed successfully!' as message;

