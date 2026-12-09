const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Medication = sequelize.define(
  'Medication',
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    patientId: { type: DataTypes.UUID, allowNull: false },
    dokterId: { type: DataTypes.UUID, allowNull: false },
    name: { type: DataTypes.STRING, allowNull: false },
    dosage: { type: DataTypes.STRING },
    frequencyPerDay: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
    instructions: { type: DataTypes.TEXT },
    startDate: { type: DataTypes.DATEONLY, allowNull: false },
    durationDays: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 30 },
    endDate: { type: DataTypes.DATEONLY },
    isActive: { type: DataTypes.BOOLEAN, defaultValue: true },
  },
  { tableName: 'medications', timestamps: true }
);

module.exports = Medication;
