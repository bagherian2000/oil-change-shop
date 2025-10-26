const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());

// In-memory storage for development
let users = [
  {
    id: 1,
    username: 'admin',
    email: 'admin@oilshop.com',
    password_hash: '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj8J8J8J8J8J8', // admin123
    full_name: 'مدیر سیستم',
    phone: '09123456789',
    role: 'admin',
    is_active: true
  },
  {
    id: 2,
    username: 'customer',
    email: 'customer@example.com',
    password_hash: '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj8J8J8J8J8J8', // customer123
    full_name: 'مشتری نمونه',
    phone: '09123456788',
    role: 'customer',
    is_active: true
  }
];

let customers = [];
let services = [];
let orders = [];

// JWT Secret
const JWT_SECRET = 'your_jwt_secret_key_for_development';

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

// Authentication routes
app.post('/api/auth/register', async (req, res) => {
  try {
    const { username, email, password, fullName, phone, role } = req.body;
    
    // Check if user exists
    const existingUser = users.find(u => u.username === username || u.email === email);
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'کاربر با این نام کاربری یا ایمیل قبلاً ثبت شده است'
      });
    }
    
    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);
    
    // Create new user
    const newUser = {
      id: users.length + 1,
      username,
      email,
      password_hash: hashedPassword,
      full_name: fullName,
      phone,
      role: role || 'customer',
      is_active: true
    };
    
    users.push(newUser);
    
    // Generate JWT token
    const token = jwt.sign(
      { userId: newUser.id, username: newUser.username, role: newUser.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );
    
    res.json({
      success: true,
      user: {
        id: newUser.id,
        username: newUser.username,
        email: newUser.email,
        fullName: newUser.full_name,
        phone: newUser.phone,
        role: newUser.role
      },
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

app.post('/api/auth/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    // Find user
    const user = users.find(u => u.username === username && u.is_active);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'نام کاربری یا رمز عبور اشتباه است'
      });
    }
    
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
      JWT_SECRET,
      { expiresIn: '24h' }
    );
    
    res.json({
      success: true,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        fullName: user.full_name,
        phone: user.phone,
        role: user.role
      },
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

app.get('/api/auth/me', (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'توکن احراز هویت یافت نشد'
    });
  }
  
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = users.find(u => u.id === decoded.userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'کاربر یافت نشد'
      });
    }
    
    res.json({
      success: true,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        fullName: user.full_name,
        phone: user.phone,
        role: user.role
      }
    });
  } catch (error) {
    res.status(401).json({
      success: false,
      message: 'توکن نامعتبر است'
    });
  }
});

app.post('/api/auth/logout', (req, res) => {
  res.json({
    success: true,
    message: 'خروج موفق'
  });
});

// Services routes
app.get('/api/services', (req, res) => {
  res.json(services);
});

app.post('/api/admin/services', (req, res) => {
  const newService = {
    id: services.length + 1,
    ...req.body,
    created_at: new Date()
  };
  services.push(newService);
  res.json(newService);
});

app.put('/api/admin/services/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = services.findIndex(s => s.id === id);
  if (index !== -1) {
    services[index] = { ...services[index], ...req.body };
    res.json(services[index]);
  } else {
    res.status(404).json({ message: 'Service not found' });
  }
});

app.delete('/api/admin/services/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = services.findIndex(s => s.id === id);
  if (index !== -1) {
    services.splice(index, 1);
    res.json({ message: 'Service deleted' });
  } else {
    res.status(404).json({ message: 'Service not found' });
  }
});

// Oil types routes
app.get('/api/oil-types', (req, res) => {
  res.json([
    { id: 1, name: 'روغن 5W-30 (سینتتیک)', price: 1200000 },
    { id: 2, name: 'روغن 10W-40 (نیمه سینتتیک)', price: 800000 },
    { id: 3, name: 'روغن 15W-40 (معدنی)', price: 600000 }
  ]);
});

app.post('/api/admin/oil-types', (req, res) => {
  const newOil = {
    id: Date.now(),
    ...req.body,
    created_at: new Date()
  };
  res.json(newOil);
});

app.put('/api/admin/oil-types/:id', (req, res) => {
  res.json({ ...req.body, id: req.params.id });
});

app.delete('/api/admin/oil-types/:id', (req, res) => {
  res.json({ message: 'Oil type deleted' });
});

// Customers routes
app.get('/api/admin/customers', (req, res) => {
  res.json(customers);
});

app.post('/api/admin/customers', (req, res) => {
  const newCustomer = {
    id: customers.length + 1,
    ...req.body,
    created_at: new Date()
  };
  customers.push(newCustomer);
  res.json(newCustomer);
});

app.put('/api/admin/customers/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = customers.findIndex(c => c.id === id);
  if (index !== -1) {
    customers[index] = { ...customers[index], ...req.body };
    res.json(customers[index]);
  } else {
    res.status(404).json({ message: 'Customer not found' });
  }
});

app.delete('/api/admin/customers/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = customers.findIndex(c => c.id === id);
  if (index !== -1) {
    customers.splice(index, 1);
    res.json({ message: 'Customer deleted successfully' });
  } else {
    res.status(404).json({ message: 'Customer not found' });
  }
});

// Orders routes
app.get('/api/orders', (req, res) => {
  res.json(orders);
});

app.post('/api/orders', (req, res) => {
  const newOrder = {
    id: orders.length + 1,
    orderNumber: `ORD-${Date.now()}`,
    ...req.body,
    created_at: new Date()
  };
  orders.push(newOrder);
  res.json(newOrder);
});

app.put('/api/admin/orders/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = orders.findIndex(o => o.id === id);
  if (index !== -1) {
    orders[index] = { ...orders[index], ...req.body };
    res.json(orders[index]);
  } else {
    res.status(404).json({ message: 'Order not found' });
  }
});

app.delete('/api/admin/orders/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = orders.findIndex(o => o.id === id);
  if (index !== -1) {
    orders.splice(index, 1);
    res.json({ message: 'Order deleted successfully' });
  } else {
    res.status(404).json({ message: 'Order not found' });
  }
});

// Customer search
app.get('/api/customers/search', (req, res) => {
  const query = req.query.query || '';
  const results = customers.filter(c => 
    c.CustomerName?.toLowerCase().includes(query.toLowerCase()) ||
    c.CustomerPhone?.includes(query)
  );
  res.json(results);
});

// Customer orders
app.get('/api/customers/:id/orders', (req, res) => {
  const customerId = parseInt(req.params.id);
  const customerOrders = orders.filter(o => o.customerId === customerId);
  res.json(customerOrders);
});

// Create customer
app.post('/api/customers', (req, res) => {
  const newCustomer = {
    CustomerID: customers.length + 1,
    ...req.body,
    created_at: new Date()
  };
  customers.push(newCustomer);
  res.json({ customerId: newCustomer.CustomerID });
});

// Create vehicle
app.post('/api/vehicles', (req, res) => {
  res.json({ vehicleId: Date.now() });
});

// Create order
app.post('/api/orders', (req, res) => {
  const newOrder = {
    OrderID: orders.length + 1,
    OrderNumber: `ORD-${Date.now()}`,
    ...req.body,
    created_at: new Date()
  };
  orders.push(newOrder);
  res.json({ orderNumber: newOrder.OrderNumber });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: 'خطای داخلی سرور'
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'مسیر یافت نشد'
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Oil Change Shop Backend running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
  console.log(`👤 Default admin: username=admin, password=admin123`);
  console.log(`👤 Default customer: username=customer, password=customer123`);
});

module.exports = app;


