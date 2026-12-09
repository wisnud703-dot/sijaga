const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const PatientProfile = sequelize.define(
  'PatientProfile',
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    userId: { type: DataTypes.UUID, allowNull: false },
    dokterId: { type: DataTypes.UUID, allowNull: true },
    nik: { type: DataTypes.STRING(32) },
    medicalRecordNumber: { type: DataTypes.STRING(50) },
    birthDate: { type: DataTypes.DATEONLY },
    gender: { type: DataTypes.ENUM('L', 'P') },
    address: { type: DataTypes.TEXT },
    bloodType: { type: DataTypes.STRING(10) },
    allergies: { type: DataTypes.TEXT },
    emergencyContactName: { type: DataTypes.STRING },
    emergencyContactPhone: { type: DataTypes.STRING },
    diagnosis: { type: DataTypes.TEXT },
    tbCategory: { type: DataTypes.STRING, defaultValue: 'Kategori 1 (TB Paru)' },
    treatmentPhase: {
      type: DataTypes.ENUM('fase_intensif', 'fase_lanjutan', 'selesai'),
      defaultValue: 'fase_intensif',
    },
    treatmentStatus: {
      type: DataTypes.ENUM('dalam_pengobatan', 'sembuh', 'pengobatan_lengkap', 'putus_berobat'),
      defaultValue: 'dalam_pengobatan',
    },
    treatmentStartDate: { type: DataTypes.DATEONLY },
    treatmentDurationDays: { type: DataTypes.INTEGER, defaultValue: 180 },
    treatmentEndDate: { type: DataTypes.DATEONLY },
    initialWeight: { type: DataTypes.FLOAT },
    latestWeight: { type: DataTypes.FLOAT },
    treatmentNotes: { type: DataTypes.TEXT },
  },
  { tableName: 'patient_profiles', timestamps: true }
);

module.exports = PatientProfile;
