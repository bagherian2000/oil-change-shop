const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { sql, poolPromise } = require('./config/database');
const { initializeDatabase } = require('./config/initDatabase');

const app = express();
const PORT = process.env.PORT || 5000;

// JWT Secret
const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret_key_for_development';

// Middleware
app.use(cors({ origin: 'http://localhost:3000', methods: ['GET', 'POST', 'PUT', 'DELETE'] }));
app.use(express.json());

// Authentication middleware
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    
    if (!token) {
        return res.status(401).json({
            success: false,
            message: 'توکن احراز هویت یافت نشد'
        });
    }
    
    jwt.verify(token, JWT_SECRET, (err, user) => {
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

// Initialize database on startup
initializeDatabase().catch(console.error);

// Authentication Routes

// Register user
app.post('/api/auth/register', async (req, res) => {
    try {
        const { username, email, password, fullName, phone, role } = req.body;
        
        // Check if user exists
        const pool = await poolPromise;
        const existingUser = await pool.request()
            .input('username', sql.VarChar, username)
            .input('email', sql.VarChar, email)
            .query('SELECT * FROM users WHERE username = @username OR email = @email');
        
        if (existingUser.recordset.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'کاربر با این نام کاربری یا ایمیل قبلاً ثبت شده است'
            });
        }
        
        // Hash password
        const saltRounds = 12;
        const hashedPassword = await bcrypt.hash(password, saltRounds);
        
        // Insert user
        const result = await pool.request()
            .input('username', sql.VarChar, username)
            .input('email', sql.VarChar, email)
            .input('password_hash', sql.VarChar, hashedPassword)
            .input('full_name', sql.VarChar, fullName)
            .input('phone', sql.VarChar, phone)
            .input('role', sql.VarChar, role || 'customer')
            .query(`
                INSERT INTO users (username, email, password_hash, full_name, phone, role) 
                VALUES (@username, @email, @password_hash, @full_name, @phone, @role)
            `);
        
        const userId = result.recordset.insertId;
        
        // Get user data (without password)
        const userData = await pool.request()
            .input('id', sql.Int, userId)
            .query('SELECT id, username, email, full_name, phone, role FROM users WHERE id = @id');
        
        // Generate JWT token
        const token = jwt.sign(
            { userId: userId, username: username, role: role || 'customer' },
            JWT_SECRET,
            { expiresIn: '24h' }
        );
        
        res.json({
            success: true,
            user: userData.recordset[0],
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

// Login user
app.post('/api/auth/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        
        // Find user
        const pool = await poolPromise;
        const result = await pool.request()
            .input('username', sql.VarChar, username)
            .query('SELECT * FROM users WHERE username = @username AND is_active = 1');
        
        if (result.recordset.length === 0) {
            return res.status(401).json({
                success: false,
                message: 'نام کاربری یا رمز عبور اشتباه است'
            });
        }
        
        const user = result.recordset[0];
        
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
app.get('/api/auth/me', authenticateToken, async (req, res) => {
    try {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('id', sql.Int, req.user.userId)
            .query('SELECT id, username, email, full_name, phone, role FROM users WHERE id = @id');
        
        if (result.recordset.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'کاربر یافت نشد'
            });
        }
        
        res.json({
            success: true,
            user: result.recordset[0]
        });
    } catch (error) {
        console.error('Get user error:', error);
        res.status(500).json({
            success: false,
            message: 'خطا در دریافت اطلاعات کاربر'
        });
    }
});

// Logout
app.post('/api/auth/logout', (req, res) => {
    res.json({
        success: true,
        message: 'خروج موفق'
    });
});

// Routes

// Get all services
app.get('/api/services', async (req, res) => {
    try {
        const pool = await poolPromise;
        const result = await pool.request().query(`
            SELECT ServiceID, ServiceName, ServiceCategory, ServicePrice, ServiceDuration 
            FROM Services 
            WHERE IsActive = 1 
            ORDER BY ServiceCategory, ServiceName
        `);
        res.json(result.recordset);
    } catch (err) {
        console.error('Error fetching services:', err);
        res.status(500).json({ error: `Failed to fetch services: ${err.message}` });
    }
});

// Get all oil types
app.get('/api/oil-types', async (req, res) => {
    try {
        const pool = await poolPromise;
        const result = await pool.request().query(`
            SELECT OilTypeID, OilName, OilPrice 
            FROM OilTypes 
            WHERE IsActive = 1 
            ORDER BY OilPrice
        `);
        res.json(result.recordset);
    } catch (err) {
        console.error('Error fetching oil types:', err);
        res.status(500).json({ error: `Failed to fetch oil types: ${err.message}` });
    }
});

// Create new customer
app.post('/api/customers', async (req, res) => {
    try {
        const { customerName, customerPhone, customerAddress } = req.body;
        if (!customerName || !customerPhone) {
            return res.status(400).json({ error: 'CustomerName and CustomerPhone are required' });
        }
        const pool = await poolPromise;
        
        const result = await pool.request()
            .input('customerName', sql.NVarChar, customerName.trim())
            .input('customerPhone', sql.NVarChar, customerPhone.trim())
            .input('customerAddress', sql.NVarChar, customerAddress ? customerAddress.trim() : null)
            .query(`
                INSERT INTO Customers (CustomerName, CustomerPhone, CustomerAddress)
                OUTPUT INSERTED.CustomerID
                VALUES (@customerName, @customerPhone, @customerAddress)
            `);
        
        res.json({ customerId: result.recordset[0].CustomerID });
    } catch (err) {
        console.error('Error creating customer:', err);
        res.status(500).json({ error: `Failed to create customer: ${err.message}` });
    }
});

// Create new vehicle
app.post('/api/vehicles', async (req, res) => {
    try {
        const { customerId, carBrand, carModel, carYear, carPlate, carMileage } = req.body;
        if (!customerId || !carBrand || !carModel || !carYear) {
            return res.status(400).json({ error: 'customerId, carBrand, carModel, and carYear are required' });
        }
        const pool = await poolPromise;
        
        const result = await pool.request()
            .input('customerId', sql.Int, customerId)
            .input('carBrand', sql.NVarChar, carBrand.trim())
            .input('carModel', sql.NVarChar, carModel.trim())
            .input('carYear', sql.Int, carYear)
            .input('carPlate', sql.NVarChar, carPlate ? carPlate.trim() : null)
            .input('carMileage', sql.Int, carMileage || 0)
            .query(`
                INSERT INTO Vehicles (CustomerID, CarBrand, CarModel, CarYear, CarPlate, CarMileage)
                OUTPUT INSERTED.VehicleID
                VALUES (@customerId, @carBrand, @carModel, @carYear, @carPlate, @carMileage)
            `);
        
        res.json({ vehicleId: result.recordset[0].VehicleID });
    } catch (err) {
        console.error('Error creating vehicle:', err);
        res.status(500).json({ error: `Failed to create vehicle: ${err.message}` });
    }
});

// Create new order
app.post('/api/orders', async (req, res) => {
    try {
        const pool = await poolPromise;
        const transaction = new sql.Transaction(pool);
        const { 
            customerId, 
            vehicleId, 
            services, 
            oilTypeId, 
            totalPrice, 
            appointmentDate, 
            appointmentTime, 
            notes 
        } = req.body;
        
        if (!customerId || !vehicleId || !services || !totalPrice) {
            return res.status(400).json({ error: 'customerId, vehicleId, services, and totalPrice are required' });
        }

        // Normalize date/time inputs
        const normalizedDate = appointmentDate ? new Date(appointmentDate) : null;
        let normalizedTime = null;
        if (appointmentTime) {
            const t = String(appointmentTime).trim();
            if (/^\d{2}:\d{2}$/.test(t)) {
                normalizedTime = t + ':00';
            } else if (/^\d{2}:\d{2}:\d{2}$/.test(t)) {
                normalizedTime = t;
            } else {
                return res.status(400).json({ error: 'Invalid appointmentTime format' });
            }
        }

        await transaction.begin();
        
        // Generate order number
        const orderNumber = 'ORD-' + Date.now();
        
        // Create order
        const orderRequest = new sql.Request(transaction);
        const orderResult = await orderRequest
            .input('orderNumber', sql.NVarChar, orderNumber)
            .input('customerId', sql.Int, customerId)
            .input('vehicleId', sql.Int, vehicleId)
            .input('totalPrice', sql.Decimal(15,2), totalPrice)
            .input('appointmentDate', sql.Date, normalizedDate)
            .input('appointmentTime', sql.Time, normalizedTime)
            .input('notes', sql.NVarChar, notes ? notes.trim() : null)
            .query(`
                INSERT INTO Orders (OrderNumber, CustomerID, VehicleID, TotalPrice, AppointmentDate, AppointmentTime, Notes)
                OUTPUT INSERTED.OrderID
                VALUES (@orderNumber, @customerId, @vehicleId, @totalPrice, @appointmentDate, @appointmentTime, @notes)
            `);
        
        const orderId = orderResult.recordset[0].OrderID;
        
        // Add services to order
        for (const service of services) {
            if (!service.serviceId || !service.price) {
                await transaction.rollback();
                return res.status(400).json({ error: 'Each service must have serviceId and price' });
            }
            await new sql.Request(transaction)
                .input('orderId', sql.Int, orderId)
                .input('serviceId', sql.Int, service.serviceId)
                .input('servicePrice', sql.Decimal(15,2), service.price)
                .query(`
                    INSERT INTO OrderServices (OrderID, ServiceID, ServicePrice)
                    VALUES (@orderId, @serviceId, @servicePrice)
                `);
        }
        
        // Add oil to order
        if (oilTypeId) {
            const oilPriceResult = await new sql.Request(transaction)
                .input('oilTypeId', sql.Int, oilTypeId)
                .query('SELECT OilPrice FROM OilTypes WHERE OilTypeID = @oilTypeId');
            
            if (oilPriceResult.recordset.length === 0) {
                await transaction.rollback();
                return res.status(404).json({ error: 'OilTypeID not found' });
            }
            
            const oilPrice = oilPriceResult.recordset[0].OilPrice;
            
            await new sql.Request(transaction)
                .input('orderId', sql.Int, orderId)
                .input('oilTypeId', sql.Int, oilTypeId)
                .input('oilPrice', sql.Decimal(15,2), oilPrice)
                .query(`
                    INSERT INTO OrderOils (OrderID, OilTypeID, OilPrice)
                    VALUES (@orderId, @oilTypeId, @oilPrice)
                `);
        }
        
        await transaction.commit();
        
        res.json({ 
            orderId, 
            orderNumber,
            message: 'Order created successfully' 
        });
        
    } catch (err) {
        try { if (err && err.transaction && err.transaction._aborted === false) { await err.transaction.rollback(); } } catch (_) {}
        console.error('Error creating order:', err);
        res.status(500).json({ error: `Failed to create order: ${err.message}` });
    }
});

// ---------- Admin CRUD: Services ----------
app.post('/api/admin/services', async (req, res) => {
    try {
        const { ServiceName, ServiceCategory, ServicePrice, ServiceDuration, IsActive = 1 } = req.body;
        if (!ServiceName || !ServiceCategory || !ServicePrice || !ServiceDuration) {
            return res.status(400).json({ error: 'ServiceName, ServiceCategory, ServicePrice, and ServiceDuration are required' });
        }
        const pool = await poolPromise;
        const result = await pool.request()
            .input('name', sql.NVarChar, ServiceName.trim())
            .input('cat', sql.NVarChar, ServiceCategory.trim())
            .input('price', sql.Decimal(15,2), ServicePrice)
            .input('dur', sql.Int, ServiceDuration)
            .input('act', sql.Bit, IsActive)
            .query(`INSERT INTO Services (ServiceName, ServiceCategory, ServicePrice, ServiceDuration, IsActive)
                    OUTPUT INSERTED.*
                    VALUES (@name, @cat, @price, @dur, @act)`);
        res.json(result.recordset[0]);
    } catch (err) {
        console.error('Create service failed:', err);
        res.status(500).json({ error: `Create service failed: ${err.message}` });
    }
});

app.put('/api/admin/services/:id', async (req, res) => {
    try {
        const id = parseInt(req.params.id, 10);
        const { ServiceName, ServiceCategory, ServicePrice, ServiceDuration, IsActive } = req.body;
        if (!ServiceName || !ServiceCategory || !ServicePrice || !ServiceDuration) {
            return res.status(400).json({ error: 'ServiceName, ServiceCategory, ServicePrice, and ServiceDuration are required' });
        }
        const pool = await poolPromise;
        await pool.request()
            .input('id', sql.Int, id)
            .input('name', sql.NVarChar, ServiceName.trim())
            .input('cat', sql.NVarChar, ServiceCategory.trim())
            .input('price', sql.Decimal(15,2), ServicePrice)
            .input('dur', sql.Int, ServiceDuration)
            .input('act', sql.Bit, IsActive)
            .query(`UPDATE Services SET 
                        ServiceName = @name,
                        ServiceCategory = @cat,
                        ServicePrice = @price,
                        ServiceDuration = @dur,
                        IsActive = @act
                    WHERE ServiceID = @id`);
        res.json({ message: 'Service updated' });
    } catch (err) {
        console.error('Update service failed:', err);
        res.status(500).json({ error: `Update service failed: ${err.message}` });
    }
});

app.delete('/api/admin/services/:id', async (req, res) => {
    try {
        const id = parseInt(req.params.id, 10);
        const pool = await poolPromise;
        const ref = await pool.request().input('id', sql.Int, id)
            .query('SELECT COUNT(*) AS cnt FROM OrderServices WHERE ServiceID = @id');
        if (ref.recordset[0].cnt > 0) {
            await pool.request().input('id', sql.Int, id)
                .query('UPDATE Services SET IsActive = 0 WHERE ServiceID = @id');
            return res.json({ message: 'Service deactivated due to references', softDeleted: true });
        }
        await pool.request().input('id', sql.Int, id).query('DELETE FROM Services WHERE ServiceID = @id');
        res.json({ message: 'Service deleted', softDeleted: false });
    } catch (err) {
        console.error('Delete service failed:', err);
        res.status(500).json({ error: `Delete service failed: ${err.message}` });
    }
});

// ---------- Admin CRUD: Oil Types ----------
app.post('/api/admin/oil-types', async (req, res) => {
    try {
        const { OilName, OilPrice, IsActive = 1 } = req.body;
        if (!OilName || !OilPrice) {
            return res.status(400).json({ error: 'OilName and OilPrice are required' });
        }
        const pool = await poolPromise;
        const result = await pool.request()
            .input('name', sql.NVarChar, OilName.trim())
            .input('price', sql.Decimal(15,2), OilPrice)
            .input('act', sql.Bit, IsActive)
            .query(`INSERT INTO OilTypes (OilName, OilPrice, IsActive)
                    OUTPUT INSERTED.*
                    VALUES (@name, @price, @act)`);
        res.json(result.recordset[0]);
    } catch (err) {
        console.error('Create oil type failed:', err);
        res.status(500).json({ error: `Create oil type failed: ${err.message}` });
    }
});

app.put('/api/admin/oil-types/:id', async (req, res) => {
    try {
        const id = parseInt(req.params.id, 10);
        const { OilName, OilPrice, IsActive } = req.body;
        if (!OilName || !OilPrice) {
            return res.status(400).json({ error: 'OilName and OilPrice are required' });
        }
        const pool = await poolPromise;
        await pool.request()
            .input('id', sql.Int, id)
            .input('name', sql.NVarChar, OilName.trim())
            .input('price', sql.Decimal(15,2), OilPrice)
            .input('act', sql.Bit, IsActive)
            .query(`UPDATE OilTypes SET 
                        OilName = @name,
                        OilPrice = @price,
                        IsActive = @act
                    WHERE OilTypeID = @id`);
        res.json({ message: 'Oil type updated' });
    } catch (err) {
        console.error('Update oil type failed:', err);
        res.status(500).json({ error: `Update oil type failed: ${err.message}` });
    }
});

app.delete('/api/admin/oil-types/:id', async (req, res) => {
    try {
        const id = parseInt(req.params.id, 10);
        const pool = await poolPromise;
        const ref = await pool.request().input('id', sql.Int, id)
            .query('SELECT COUNT(*) AS cnt FROM OrderOils WHERE OilTypeID = @id');
        if (ref.recordset[0].cnt > 0) {
            await pool.request().input('id', sql.Int, id)
                .query('UPDATE OilTypes SET IsActive = 0 WHERE OilTypeID = @id');
            return res.json({ message: 'Oil deactivated due to references', softDeleted: true });
        }
        await pool.request().input('id', sql.Int, id).query('DELETE FROM OilTypes WHERE OilTypeID = @id');
        res.json({ message: 'Oil type deleted', softDeleted: false });
    } catch (err) {
        console.error('Delete oil type failed:', err);
        res.status(500).json({ error: `Delete oil type failed: ${err.message}` });
    }
});

// ---------- Admin: Orders (status & delete) ----------
app.put('/api/admin/orders/:id', async (req, res) => {
    try {
        const id = parseInt(req.params.id, 10);
        const { OrderStatus } = req.body;
        if (!OrderStatus) {
            return res.status(400).json({ error: 'OrderStatus is required' });
        }
        const pool = await poolPromise;
        await pool.request()
            .input('id', sql.Int, id)
            .input('st', sql.NVarChar, OrderStatus)
            .query('UPDATE Orders SET OrderStatus = @st WHERE OrderID = @id');
        res.json({ message: 'Order updated' });
    } catch (err) {
        console.error('Update order failed:', err);
        res.status(500).json({ error: `Update order failed: ${err.message}` });
    }
});

app.delete('/api/admin/orders/:id', async (req, res) => {
    try {
        const id = parseInt(req.params.id, 10);
        const pool = await poolPromise;
        // cascade delete order details then order
        await pool.request().input('id', sql.Int, id).query('DELETE FROM OrderServices WHERE OrderID = @id');
        await pool.request().input('id', sql.Int, id).query('DELETE FROM OrderOils WHERE OrderID = @id');
        await pool.request().input('id', sql.Int, id).query('DELETE FROM Orders WHERE OrderID = @id');
        res.json({ message: 'Order deleted' });
    } catch (err) {
        console.error('Delete order failed:', err);
        res.status(500).json({ error: `Delete order failed: ${err.message}` });
    }
});

// ---------- Admin CRUD: Customers ----------
app.get('/api/admin/customers', async (req, res) => {
    try {
        const pool = await poolPromise;
        const result = await pool.request().query(`
            SELECT CustomerID, CustomerName, CustomerPhone, CustomerAddress, IsActive, CreatedDate 
            FROM Customers 
            ORDER BY CreatedDate DESC
        `);
        res.json(result.recordset);
    } catch (err) {
        console.error('List customers failed:', err);
        res.status(500).json({ error: `List customers failed: ${err.message}` });
    }
});

app.post('/api/admin/customers', async (req, res) => {
    try {
        const { CustomerName, CustomerPhone, CustomerAddress, IsActive = 1 } = req.body;
        if (!CustomerName || !CustomerPhone) {
            return res.status(400).json({ error: 'CustomerName and CustomerPhone are required' });
        }
        const pool = await poolPromise;
        const result = await pool.request()
            .input('n', sql.NVarChar, CustomerName.trim())
            .input('p', sql.NVarChar, CustomerPhone.trim())
            .input('a', sql.NVarChar, CustomerAddress ? CustomerAddress.trim() : null)
            .input('act', sql.Bit, IsActive)
            .query(`
                INSERT INTO Customers (CustomerName, CustomerPhone, CustomerAddress, IsActive)
                OUTPUT INSERTED.*
                VALUES (@n, @p, @a, @act)
            `);
        res.json(result.recordset[0]);
    } catch (err) {
        console.error('Create customer failed:', err);
        res.status(500).json({ error: `Create customer failed: ${err.message}` });
    }
});

app.put('/api/admin/customers/:id', async (req, res) => {
    try {
        const id = parseInt(req.params.id, 10);
        const { CustomerName, CustomerPhone, CustomerAddress, IsActive } = req.body;
        if (!CustomerName || !CustomerPhone) {
            return res.status(400).json({ error: 'CustomerName and CustomerPhone are required' });
        }
        const pool = await poolPromise;
        await pool.request()
            .input('id', sql.Int, id)
            .input('n', sql.NVarChar, CustomerName.trim())
            .input('p', sql.NVarChar, CustomerPhone.trim())
            .input('a', sql.NVarChar, CustomerAddress ? CustomerAddress.trim() : null)
            .input('act', sql.Bit, IsActive)
            .query(`
                UPDATE Customers 
                SET CustomerName = @n, CustomerPhone = @p, CustomerAddress = @a, IsActive = @act 
                WHERE CustomerID = @id
            `);
        res.json({ message: 'Customer updated' });
    } catch (err) {
        console.error('Update customer failed:', err);
        res.status(500).json({ error: `Update customer failed: ${err.message}` });
    }
});

app.delete('/api/admin/customers/:id', async (req, res) => {
    try {
        const id = parseInt(req.params.id, 10);
        const pool = await poolPromise;
        const ref = await pool.request().input('id', sql.Int, id)
            .query('SELECT COUNT(*) AS cnt FROM Orders WHERE CustomerID = @id');
        if (ref.recordset[0].cnt > 0) {
            await pool.request().input('id', sql.Int, id)
                .query('UPDATE Customers SET IsActive = 0 WHERE CustomerID = @id');
            return res.json({ message: 'Customer deactivated due to references', softDeleted: true });
        }
        await pool.request().input('id', sql.Int, id).query('DELETE FROM Customers WHERE CustomerID = @id');
        res.json({ message: 'Customer deleted', softDeleted: false });
    } catch (err) {
        console.error('Delete customer failed:', err);
        res.status(500).json({ error: `Delete customer failed: ${err.message}` });
    }
});

// ---------- Search Customers ----------
app.get('/api/customers/search', async (req, res) => {
    try {
        const { query } = req.query;
        if (!query || query.trim() === '') {
            return res.status(400).json({ error: 'Query parameter is required' });
        }
        const pool = await poolPromise;
        const result = await pool.request()
            .input('query', sql.NVarChar, `%${query.trim()}%`)
            .query(`
                SELECT CustomerID, CustomerName, CustomerPhone, CustomerAddress 
                FROM Customers 
                WHERE (CustomerName LIKE @query OR CustomerPhone LIKE @query) AND IsActive = 1
            `);
        res.json(result.recordset);
    } catch (err) {
        console.error('Error searching customers:', err);
        res.status(500).json({ error: `Error searching customers: ${err.message}` });
    }
});

// ---------- Get Customer Orders ----------
// ---------- Get Customer Orders ----------
app.get('/api/customers/:customerId/orders', async (req, res) => {
    try {
        const { customerId } = req.params;
        const parsedCustomerId = parseInt(customerId, 10);
        if (isNaN(parsedCustomerId) || parsedCustomerId <= 0) {
            return res.status(400).json({ error: 'Invalid customerId' });
        }
        const pool = await poolPromise;
        const result = await pool.request()
            .input('customerId', sql.Int, parsedCustomerId)
            .query(`
                SELECT 
                    o.OrderNumber, 
                    c.CustomerName, 
                    v.CarBrand, 
                    v.CarModel, 
                    o.TotalPrice, 
                    o.CreatedDate, -- Removed AS CreatedAt alias
                    (
                        SELECT STRING_AGG(s.ServiceName, ',') AS services
                        FROM OrderServices os
                        INNER JOIN Services s ON os.ServiceID = s.ServiceID
                        WHERE os.OrderID = o.OrderID
                    ) AS services
                FROM Orders o
                INNER JOIN Customers c ON o.CustomerID = c.CustomerID
                INNER JOIN Vehicles v ON o.VehicleID = v.VehicleID
                WHERE o.CustomerId = @customerId AND o.IsActive = 1
                ORDER BY o.CreatedDate DESC
            `);
        
        // Clean up the services field (handle NULL case)
        const orders = result.recordset.map(order => ({
            ...order,
            services: order.services || ''
        }));
        
        res.json(orders);
    } catch (err) {
        console.error('Error fetching customer orders:', err);
        res.status(500).json({ error: `Error fetching customer orders: ${err.message}` });
    }
});

// Get order history
app.get('/api/orders', async (req, res) => {
    try {
        const pool = await poolPromise;
        const result = await pool.request().query(`
            SELECT 
                o.OrderID,
                o.OrderNumber,
                c.CustomerName,
                c.CustomerPhone,
                v.CarBrand,
                v.CarModel,
                o.TotalPrice,
                o.AppointmentDate,
                o.AppointmentTime,
                o.OrderStatus,
                o.CreatedDate
            FROM Orders o
            INNER JOIN Customers c ON o.CustomerID = c.CustomerID
            INNER JOIN Vehicles v ON o.VehicleID = v.VehicleID
            WHERE o.IsActive = 1
            ORDER BY o.CreatedDate DESC
        `);
        res.json(result.recordset);
    } catch (err) {
        console.error('Error fetching orders:', err);
        res.status(500).json({ error: `Failed to fetch orders: ${err.message}` });
    }
});

// Get order details
app.get('/api/orders/:orderId', async (req, res) => {
    try {
        const { orderId } = req.params;
        const parsedOrderId = parseInt(orderId, 10);
        if (isNaN(parsedOrderId) || parsedOrderId <= 0) {
            return res.status(400).json({ error: 'Invalid orderId' });
        }
        const pool = await poolPromise;
        
        // Get order info
        const orderResult = await pool.request()
            .input('orderId', sql.Int, parsedOrderId)
            .query(`
                SELECT 
                    o.OrderID,
                    o.OrderNumber,
                    c.CustomerName,
                    c.CustomerPhone,
                    c.CustomerAddress,
                    v.CarBrand,
                    v.CarModel,
                    v.CarYear,
                    v.CarPlate,
                    v.CarMileage,
                    o.TotalPrice,
                    o.AppointmentDate,
                    o.AppointmentTime,
                    o.Notes,
                    o.OrderStatus,
                    o.CreatedDate
                FROM Orders o
                INNER JOIN Customers c ON o.CustomerID = c.CustomerID
                INNER JOIN Vehicles v ON o.VehicleID = v.VehicleID
                WHERE o.OrderID = @orderId
            `);
        
        if (orderResult.recordset.length === 0) {
            return res.status(404).json({ error: 'Order not found' });
        }
        
        // Get services
        const servicesResult = await pool.request()
            .input('orderId', sql.Int, parsedOrderId)
            .query(`
                SELECT s.ServiceName, os.ServicePrice
                FROM OrderServices os
                INNER JOIN Services s ON os.ServiceID = s.ServiceID
                WHERE os.OrderID = @orderId
            `);
        
        // Get oil
        const oilResult = await pool.request()
            .input('orderId', sql.Int, parsedOrderId)
            .query(`
                SELECT ot.OilName, oo.OilPrice
                FROM OrderOils oo
                INNER JOIN OilTypes ot ON oo.OilTypeID = ot.OilTypeID
                WHERE oo.OrderID = @orderId
            `);
        
        res.json({
            order: orderResult.recordset[0],
            services: servicesResult.recordset,
            oil: oilResult.recordset[0] || null
        });
        
    } catch (err) {
        console.error('Error fetching order details:', err);
        res.status(500).json({ error: `Failed to fetch order details: ${err.message}` });
    }
});

// Update order status
app.put('/api/orders/:orderId/status', async (req, res) => {
    try {
        const { orderId } = req.params;
        const { status } = req.body;
        const parsedOrderId = parseInt(orderId, 10);
        if (isNaN(parsedOrderId) || parsedOrderId <= 0) {
            return res.status(400).json({ error: 'Invalid orderId' });
        }
        if (!status) {
            return res.status(400).json({ error: 'Status is required' });
        }
        const pool = await poolPromise;
        
        await pool.request()
            .input('orderId', sql.Int, parsedOrderId)
            .input('status', sql.NVarChar, status)
            .query(`
                UPDATE Orders 
                SET OrderStatus = @status 
                WHERE OrderID = @orderId
            `);
        
        res.json({ message: 'Order status updated successfully' });
    } catch (err) {
        console.error('Error updating order status:', err);
        res.status(500).json({ error: `Failed to update order status: ${err.message}` });
    }
});

// Health check
app.get('/api/health', async (req, res) => {
    try {
        const pool = await poolPromise;
        await pool.request().query('SELECT 1');
        res.json({ status: 'OK', message: 'Database connection successful' });
    } catch (err) {
        console.error('Health check failed:', err);
        res.status(500).json({ status: 'ERROR', message: `Database connection failed: ${err.message}` });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});