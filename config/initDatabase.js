const { sql, poolPromise } = require('./database');

async function initializeDatabase() {
    try {
        const pool = await poolPromise;
        // Log the database we are connected to
        const dbCheck = await pool.request().query("SELECT DB_NAME() AS dbname");
        console.log('Using database:', dbCheck.recordset[0].dbname);
        
        // Create Customers table
        await pool.request().query(`
            IF OBJECT_ID('dbo.Customers','U') IS NULL
            CREATE TABLE dbo.Customers (
                CustomerID INT IDENTITY(1,1) PRIMARY KEY,
                CustomerName NVARCHAR(100) NOT NULL,
                CustomerPhone NVARCHAR(20) NOT NULL,
                CustomerAddress NVARCHAR(500),
                CreatedDate DATETIME DEFAULT GETDATE(),
                IsActive BIT DEFAULT 1
            )
        `);

        // Create Vehicles table
        await pool.request().query(`
            IF OBJECT_ID('dbo.Vehicles','U') IS NULL
            CREATE TABLE dbo.Vehicles (
                VehicleID INT IDENTITY(1,1) PRIMARY KEY,
                CustomerID INT FOREIGN KEY REFERENCES dbo.Customers(CustomerID),
                CarBrand NVARCHAR(50) NOT NULL,
                CarModel NVARCHAR(50) NOT NULL,
                CarYear INT,
                CarPlate NVARCHAR(20),
                CarMileage INT,
                CreatedDate DATETIME DEFAULT GETDATE(),
                IsActive BIT DEFAULT 1
            )
        `);

        // Create Services table
        await pool.request().query(`
            IF OBJECT_ID('dbo.Services','U') IS NULL
            CREATE TABLE dbo.Services (
                ServiceID INT IDENTITY(1,1) PRIMARY KEY,
                ServiceName NVARCHAR(100) NOT NULL,
                ServiceCategory NVARCHAR(50) NOT NULL,
                ServicePrice DECIMAL(15,2) NOT NULL,
                ServiceDuration INT NOT NULL,
                CreatedDate DATETIME DEFAULT GETDATE(),
                IsActive BIT DEFAULT 1
            )
        `);

        // Create OilTypes table
        await pool.request().query(`
            IF OBJECT_ID('dbo.OilTypes','U') IS NULL
            CREATE TABLE dbo.OilTypes (
                OilTypeID INT IDENTITY(1,1) PRIMARY KEY,
                OilName NVARCHAR(100) NOT NULL,
                OilPrice DECIMAL(15,2) NOT NULL,
                CreatedDate DATETIME DEFAULT GETDATE(),
                IsActive BIT DEFAULT 1
            )
        `);

        // Create Orders table
        await pool.request().query(`
            IF OBJECT_ID('dbo.Orders','U') IS NULL
            CREATE TABLE dbo.Orders (
                OrderID INT IDENTITY(1,1) PRIMARY KEY,
                OrderNumber NVARCHAR(50) UNIQUE NOT NULL,
                CustomerID INT FOREIGN KEY REFERENCES dbo.Customers(CustomerID),
                VehicleID INT FOREIGN KEY REFERENCES dbo.Vehicles(VehicleID),
                TotalPrice DECIMAL(15,2) NOT NULL,
                AppointmentDate DATE,
                AppointmentTime TIME,
                Notes NVARCHAR(1000),
                OrderStatus NVARCHAR(20) DEFAULT 'Pending',
                CreatedDate DATETIME DEFAULT GETDATE(),
                IsActive BIT DEFAULT 1
            )
        `);

        // Create OrderServices table (Many-to-Many relationship)
        await pool.request().query(`
            IF OBJECT_ID('dbo.OrderServices','U') IS NULL
            CREATE TABLE dbo.OrderServices (
                OrderServiceID INT IDENTITY(1,1) PRIMARY KEY,
                OrderID INT FOREIGN KEY REFERENCES dbo.Orders(OrderID),
                ServiceID INT FOREIGN KEY REFERENCES dbo.Services(ServiceID),
                ServicePrice DECIMAL(15,2) NOT NULL,
                CreatedDate DATETIME DEFAULT GETDATE()
            )
        `);

        // Create OrderOils table
        await pool.request().query(`
            IF OBJECT_ID('dbo.OrderOils','U') IS NULL
            CREATE TABLE dbo.OrderOils (
                OrderOilID INT IDENTITY(1,1) PRIMARY KEY,
                OrderID INT FOREIGN KEY REFERENCES dbo.Orders(OrderID),
                OilTypeID INT FOREIGN KEY REFERENCES dbo.OilTypes(OilTypeID),
                OilPrice DECIMAL(15,2) NOT NULL,
                CreatedDate DATETIME DEFAULT GETDATE()
            )
        `);

        // Insert default services
        await pool.request().query(`
            IF NOT EXISTS (SELECT 1 FROM dbo.Services WHERE ServiceName = N'تعویض روغن موتور')
            INSERT INTO dbo.Services (ServiceName, ServiceCategory, ServicePrice, ServiceDuration) VALUES
            (N'تعویض روغن موتور', N'سرویس‌های پایه', 800000, 30),
            (N'تعویض فیلتر روغن', N'سرویس‌های پایه', 300000, 15),
            (N'تعویض فیلتر هوا', N'سرویس‌های پایه', 250000, 20),
            (N'تعویض فیلتر سوخت', N'سرویس‌های پایه', 400000, 25),
            (N'تعویض شمع‌ها', N'سرویس‌های موتور', 600000, 45),
            (N'تعویض تسمه تایم', N'سرویس‌های موتور', 2500000, 120),
            (N'تعویض پمپ آب', N'سرویس‌های موتور', 1800000, 90),
            (N'تعویض ترموستات', N'سرویس‌های موتور', 500000, 30),
            (N'تعویض لنت ترمز', N'سرویس‌های ترمز', 1200000, 60),
            (N'تعویض دیسک ترمز', N'سرویس‌های ترمز', 2000000, 90),
            (N'تعویض روغن ترمز', N'سرویس‌های ترمز', 400000, 30),
            (N'تعویض لوله‌های ترمز', N'سرویس‌های ترمز', 800000, 45),
            (N'تعویض روغن گیربکس', N'سرویس‌های گیربکس', 600000, 45),
            (N'تعویض کلاچ', N'سرویس‌های گیربکس', 3500000, 180),
            (N'تعویض روغن دنده', N'سرویس‌های گیربکس', 400000, 30),
            (N'تعویض باتری', N'سرویس‌های برقی', 1500000, 20),
            (N'تعویض آلترناتور', N'سرویس‌های برقی', 2500000, 90),
            (N'تعویض استارت', N'سرویس‌های برقی', 2000000, 60),
            (N'تعمیر چراغ‌ها', N'سرویس‌های برقی', 300000, 30),
            (N'تعویض کمک‌فنر', N'سرویس‌های تعلیق', 2000000, 90),
            (N'تعویض فنر', N'سرویس‌های تعلیق', 1500000, 60),
            (N'تعویض بوش', N'سرویس‌های تعلیق', 800000, 45),
            (N'تنظیم فرمان', N'سرویس‌های تعلیق', 500000, 30),
            (N'تعویض لاستیک', N'سرویس‌های لاستیک', 800000, 30),
            (N'بالانس لاستیک', N'سرویس‌های لاستیک', 200000, 20),
            (N'جابجایی لاستیک', N'سرویس‌های لاستیک', 150000, 15),
            (N'پنچرگیری', N'سرویس‌های لاستیک', 100000, 20),
            (N'شارژ گاز کولر', N'سرویس‌های کولر', 600000, 45),
            (N'تعویض فیلتر کولر', N'سرویس‌های کولر', 200000, 15),
            (N'تعمیر کمپرسور', N'سرویس‌های کولر', 3000000, 120),
            (N'سرویس کامل خودرو', N'سرویس کامل', 5000000, 240),
            (N'بررسی قبل از خرید', N'سرویس کامل', 1500000, 120),
            (N'بررسی گارانتی', N'سرویس کامل', 800000, 60)
        `);

        // Insert default oil types
        await pool.request().query(`
            IF NOT EXISTS (SELECT 1 FROM dbo.OilTypes WHERE OilName = N'روغن 5W-30 (سینتتیک)')
            INSERT INTO dbo.OilTypes (OilName, OilPrice) VALUES
            (N'روغن 5W-30 (سینتتیک)', 1200000),
            (N'روغن 10W-40 (نیمه سینتتیک)', 800000),
            (N'روغن 15W-40 (معدنی)', 600000),
            (N'روغن 5W-20 (سینتتیک)', 1400000),
            (N'روغن 0W-20 (سینتتیک)', 1600000)
        `);

        console.log('Database tables created successfully!');
        
    } catch (err) {
        console.error('Error initializing database:', err);
        throw err;
    }
}

module.exports = { initializeDatabase };

