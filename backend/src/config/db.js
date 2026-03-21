const mysql = require('mysql2');

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'rootpassword',
  database: process.env.DB_NAME || 'booking_system',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  timezone: 'local' 
});L


module.exports = pool.promise();