import mysql from 'mysql2';
import dotenv from 'dotenv';

dotenv.config();
//Handle Multiple DB Request 
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

const promisePool = pool.promise();

promisePool.query('SELECT 1')
  .then(() => {
    console.log(' Database connected successfully');
  })
  .catch((err) => {
    console.error('Database connection failed:', err.message);
  });

export default promisePool;
