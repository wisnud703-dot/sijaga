const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const HealthReport = sequelize.define(
  'HealthReport',
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    patientId: { type: DataTypes.UUID, allowNull: false },
    reportDate: { type: DataTypes.DATEONLY, allowNull: false },
    symptoms: { type: DataTypes.TEXT },
    symptomNotes: { type: DataTypes.TEXT },
    weightKg: { type: DataTypes.FLOAT },
    sideEffects: { type: DataTypes.TEXT },
    sideEffectSeverity: {
      type: DataTypes.ENUM('tidak_ada', 'ringan', 'sedang', 'berat'),
      defaultValue: 'tidak_ada',
    },
    sideEffectNotes: { type: DataTypes.TEXT },
    isReviewed: { type: DataTypes.BOOLEAN, defaultValue: false },
    adminResponse: { type: DataTypes.TEXT },
    reviewedAt: { type: DataTypes.DATE },
  },
  { tableName: 'health_reports', timestamps: true }
);

module.exports = HealthReport;
