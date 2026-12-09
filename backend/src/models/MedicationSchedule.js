const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const MedicationSchedule = sequelize.define(
  'MedicationSchedule',
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    medicationId: { type: DataTypes.UUID, allowNull: false },
    time: { type: DataTypes.TIME, allowNull: false },
    label: { type: DataTypes.STRING },
  },
  { tableName: 'medication_schedules', timestamps: true }
);

module.exports = MedicationSchedule;
