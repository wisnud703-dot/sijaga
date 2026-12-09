const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ControlSchedule = sequelize.define(
  'ControlSchedule',
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    patientId: { type: DataTypes.UUID, allowNull: false },
    createdById: { type: DataTypes.UUID, allowNull: true },
    scheduledDate: { type: DataTypes.DATEONLY, allowNull: false },
    scheduledTime: { type: DataTypes.TIME, defaultValue: '08:00:00' },
    location: { type: DataTypes.STRING, defaultValue: 'Poli TB Puskesmas' },
    purpose: { type: DataTypes.STRING, defaultValue: 'Kontrol rutin & pengambilan OAT' },
    status: {
      type: DataTypes.ENUM('terjadwal', 'hadir', 'terlambat', 'dibatalkan'),
      defaultValue: 'terjadwal',
    },
    attendedAt: { type: DataTypes.DATE },
    notes: { type: DataTypes.TEXT },
    resultNotes: { type: DataTypes.TEXT },
  },
  { tableName: 'control_schedules', timestamps: true }
);

module.exports = ControlSchedule;
