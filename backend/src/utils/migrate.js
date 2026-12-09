require('dotenv').config();
const { sequelize } = require('../models');

(async () => {
  try {
    await sequelize.authenticate();
    await sequelize.sync({ alter: true });
    console.log('Migrasi TB Care selesai, seluruh tabel berhasil diperbarui.');
    process.exit(0);
  } catch (err) {
    console.error('Migrasi gagal:', err);
    process.exit(1);
  }
})();
