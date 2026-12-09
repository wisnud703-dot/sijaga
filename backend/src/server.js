require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const http = require('http');

const { sequelize } = require('./models');
const { startReminderCron } = require('./utils/reminderCron');

const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');
const pasienRoutes = require('./routes/pasienRoutes');

const app = express();
const server = http.createServer(app);

app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(express.json({ limit: '5mb' }));
app.use(morgan('dev'));

app.get('/health', (req, res) =>
  res.json({ app: 'TB Care API', status: 'ok', time: new Date().toISOString() })
);

app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/pasien', pasienRoutes);

app.use((req, res) => res.status(404).json({ message: 'Endpoint tidak ditemukan' }));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: 'Terjadi kesalahan server', error: err.message });
});

const PORT = process.env.PORT || 8080;

(async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Database TB Care terhubung');
    startReminderCron();
    server.listen(PORT, () => console.log(`🚀 Server TB Care berjalan di port ${PORT}`));
  } catch (err) {
    console.error('❌ Gagal konek database:', err.message);
    process.exit(1);
  }
})();
