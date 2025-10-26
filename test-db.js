const { sql, poolPromise } = require('./config/database');
const { initializeDatabase } = require('./config/initDatabase');

async function testDatabaseConnection() {
    try {
        console.log('Testing database connection...');
        
        // Test connection
        const pool = await poolPromise;
        console.log('✅ Database connection successful!');
        
        // Initialize database
        console.log('Initializing database tables...');
        await initializeDatabase();
        console.log('✅ Database initialization complete!');
        
        // Test a simple query
        const result = await pool.request().query('SELECT COUNT(*) as count FROM Customers');
        console.log('✅ Test query successful. Customer count:', result.recordset[0].count);
        
        console.log('\n🎉 Database setup completed successfully!');
        console.log('You can now run: npm run server');
        
    } catch (error) {
        console.error('❌ Database connection failed:', error.message);
        console.error('Please check your database credentials and network connection.');
        process.exit(1);
    }
}

testDatabaseConnection();


