
require('dotenv').config();

const fs = require('fs');
const { Sequelize } = require('sequelize');

const DB_HOST =
  process.env.DB_HOST || process.env.MYSQLHOST;

const DB_PORT = Number(
  process.env.DB_PORT || process.env.MYSQLPORT || 3306
);

const DB_NAME =
  process.env.DB_NAME ||
  process.env.MYSQLDATABASE ||
  'railway';

const DB_USER =
  process.env.DB_USER ||
  process.env.MYSQLUSER ||
  'root';

const DB_PASSWORD =
  process.env.DB_PASSWORD ||
  process.env.MYSQLPASSWORD;

if (!DB_HOST) {
  throw new Error('DB_HOST belum dikonfigurasi');
}

if (!DB_PASSWORD) {
  throw new Error('DB_PASSWORD belum dikonfigurasi');
}

if (
  !Number.isInteger(DB_PORT) ||
  DB_PORT < 1 ||
  DB_PORT > 65535
) {
  throw new Error('DB_PORT tidak valid');
}

const useSSL = process.env.DB_SSL === 'true';

const allowPublicKeyRetrieval =
  process.env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL === 'true';

const sslOptions = {
  rejectUnauthorized: true,
};

if (useSSL && process.env.DB_SSL_CA) {
  if (!fs.existsSync(process.env.DB_SSL_CA)) {
    throw new Error('Sertifikat SSL tidak ditemukan');
  }

  sslOptions.ca = fs.readFileSync(
    process.env.DB_SSL_CA,
    'utf8'
  );
}

console.log('================================');
console.log('TB CARE DATABASE CONFIGURATION');
console.log('Host     :', DB_HOST);
console.log('Port     :', DB_PORT);
console.log('Database :', DB_NAME);
console.log('Username :', DB_USER);
console.log('SSL      :', useSSL);
console.log('================================');

const sequelize = new Sequelize(
  DB_NAME,
  DB_USER,
  DB_PASSWORD,
  {
    host: DB_HOST,
    port: DB_PORT,
    dialect: 'mysql',
    logging: false,
    timezone: '+08:00',

    pool: {
      max: 10,
      min: 0,
      acquire: 60000,
      idle: 10000,
    },

    dialectOptions: {
      connectTimeout: 60000,

      allowPublicKeyRetrieval:
        !useSSL && allowPublicKeyRetrieval,

      ...(useSSL ? { ssl: sslOptions } : {}),
    },

    define: {
      charset: 'utf8mb4',
      collate: 'utf8mb4_unicode_ci',
    },
  }
);

module.exports = sequelize;
