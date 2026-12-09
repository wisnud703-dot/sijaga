const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const MedicationLog = sequelize.define(
  'MedicationLog',
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    medicationId: { type: DataTypes.UUID, allowNull: false },
    scheduleId: { type: DataTypes.UUID, allowNull: false },
    patientId: { type: DataTypes.UUID, allowNull: false },
    scheduledDate: { type: DataTypes.DATEONLY, allowNull: false },
    scheduledTime: { type: DataTypes.TIME, allowNull: false },
    status: { type: DataTypes.ENUM('menunggu', 'diminum', 'terlewat'), defaultValue: 'menunggu' },
    takenAt: { type: DataTypes.DATE },
    notes: { type: DataTypes.STRING },
  },
  {
    tableName: 'medication_logs',
    timestamps: true,
    indexes: [{ unique: true, fields: ['scheduleId', 'scheduledDate'] }],
  }
);

module.exports = MedicationLog;
