const sql = require('mssql');

const config = {
    server: '10.85.66.20',
    user: 'ramin',
    password: 'ram_1350',
    database: 'payamresan',
    port: 1433,
    options: {
        encrypt: false, // Use this if you're on Windows Azure
        trustServerCertificate: true, // Use this if you're on Windows Azure
        enableArithAbort: true
    },
    pool: {
        max: 10,
        min: 0,
        idleTimeoutMillis: 30000
    }
};

// Create connection pool
const poolPromise = new sql.ConnectionPool(config)
    .connect()
    .then(pool => {
        console.log('Connected to SQL Server');
        return pool;
    })
    .catch(err => {
        console.error('Database connection failed:', err);
        throw err;
    });

module.exports = {
    sql,
    poolPromise
};
