require('dotenv').config();

const fs = require('fs');
const { Sequelize } = require('sequelize');

const useSSL = process.env.DB_SSL === 'true';

const sslOptions = {
  rejectUnauthorized: true,
};

if (process.env.DB_SSL_CA && fs.existsSync(process.env.DB_SSL_CA)) {
  sslOptions.ca = fs.readFileSync(process.env.DB_SSL_CA, 'utf8');
}

const sequelize = new Sequelize(
  process.env.DB_NAME || 'railway',
  process.env.DB_USER || 'root',
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 3306),
    dialect: 'mysql',
    logging: false,
    timezone: '+08:00',
    pool: {
      max: 10,
      min: 0,
      acquire: 30000,
      idle: 10000,
    },
    dialectOptions: {
      connectTimeout: 30000,
      ...(useSSL ? { ssl: sslOptions } : {}),
    },
    define: {
      charset: 'utf8mb4',
      collate: 'utf8mb4_unicode_ci',
    },
  }
);

module.exports = sequelize;
