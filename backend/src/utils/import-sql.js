const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

(async () => {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    multipleStatements: true,
  });

  // Lewati kalau data sudah ada (kecuali FORCE_IMPORT=true)
  try {
    const [r] = await conn.query('SELECT COUNT(*) AS total FROM users');
    if (r[0].total > 0 && process.env.FORCE_IMPORT !== 'true') {
      console.log('Data sudah ada, import dilewati.');
      await conn.end();
      return;
    }
  } catch (e) {
    // tabel belum ada, lanjut import
  }

  let sql = fs.readFileSync(path.join(__dirname, '../config/tb_care_db.sql'), 'utf8');
  sql = sql
    .replace(/utf8mb4_0900_ai_ci/g, 'utf8mb4_general_ci')
    .replace(/^\s*CREATE DATABASE.*$/gim, '')
    .replace(/^\s*USE\s+.*$/gim, '');

  await conn.query('SET FOREIGN_KEY_CHECKS=0');
  await conn.query(sql);
  await conn.query('SET FOREIGN_KEY_CHECKS=1');

  const [t] = await conn.query('SHOW TABLES');
  const [u] = await conn.query('SELECT COUNT(*) AS total FROM users');
  console.log('IMPORT SELESAI. Tabel:', t.length, '| users:', u[0].total);
  await conn.end();
})().catch((e) => {
  console.error('IMPORT GAGAL:', e.message);
  process.exit(1);
});
