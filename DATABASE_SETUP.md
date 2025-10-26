# Database Setup Instructions

## SQL Server Database Configuration

Your Iranian Oil Change Service Shop app is now connected to SQL Server with the following configuration:

- **Server**: 10.85.66.20
- **Database**: payamresan
- **User**: ramin
- **Password**: ram_1350

## Database Tables Created

The following tables have been created in your database:

### 1. Customers Table
- CustomerID (Primary Key)
- CustomerName
- CustomerPhone
- CustomerAddress
- CreatedDate
- IsActive

### 2. Vehicles Table
- VehicleID (Primary Key)
- CustomerID (Foreign Key)
- CarBrand
- CarModel
- CarYear
- CarPlate
- CarMileage
- CreatedDate
- IsActive

### 3. Services Table
- ServiceID (Primary Key)
- ServiceName
- ServiceCategory
- ServicePrice
- ServiceDuration
- CreatedDate
- IsActive

### 4. OilTypes Table
- OilTypeID (Primary Key)
- OilName
- OilPrice
- CreatedDate
- IsActive

### 5. Orders Table
- OrderID (Primary Key)
- OrderNumber (Unique)
- CustomerID (Foreign Key)
- VehicleID (Foreign Key)
- TotalPrice
- AppointmentDate
- AppointmentTime
- Notes
- OrderStatus
- CreatedDate
- IsActive

### 6. OrderServices Table (Many-to-Many)
- OrderServiceID (Primary Key)
- OrderID (Foreign Key)
- ServiceID (Foreign Key)
- ServicePrice
- CreatedDate

### 7. OrderOils Table
- OrderOilID (Primary Key)
- OrderID (Foreign Key)
- OilTypeID (Foreign Key)
- OilPrice
- CreatedDate

## How to Run the Application

### 1. Install Dependencies
```bash
npm install
```

### 2. Test Database Connection
```bash
npm run test-db
```

### 3. Start the Server
```bash
npm run server
```

### 4. Start the React App (in another terminal)
```bash
npm start
```

### 5. Run Both Together
```bash
npm run dev
```

## API Endpoints

The server provides the following API endpoints:

- `GET /api/health` - Check database connection
- `GET /api/services` - Get all services
- `GET /api/oil-types` - Get all oil types
- `POST /api/customers` - Create new customer
- `POST /api/vehicles` - Create new vehicle
- `POST /api/orders` - Create new order
- `GET /api/orders` - Get order history
- `GET /api/orders/:orderId` - Get order details
- `PUT /api/orders/:orderId/status` - Update order status

## Features

✅ **Database Integration**: All transactions are saved to SQL Server
✅ **Persian Language Support**: Full RTL support for Iranian users
✅ **Comprehensive Services**: 30+ automotive services
✅ **Iranian Car Brands**: Support for local car brands
✅ **Real-time Pricing**: Dynamic price calculation
✅ **Order Management**: Complete order tracking
✅ **Customer History**: Previous orders tracking
✅ **Appointment Scheduling**: Date and time booking
✅ **Receipt Generation**: Professional invoices
✅ **Error Handling**: Graceful fallback to local data

## Troubleshooting

If you encounter connection issues:

1. Check if SQL Server is running on 10.85.66.20
2. Verify network connectivity
3. Ensure the database 'payamresan' exists
4. Check user credentials (ramin/ram_1350)
5. Verify SQL Server allows remote connections

The app will automatically fallback to local data if the database is unavailable.


