const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const PuskesmasProfile = sequelize.define(
  'PuskesmasProfile',
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    name: { type: DataTypes.STRING, allowNull: false, defaultValue: 'Puskesmas TB Care' },
    code: { type: DataTypes.STRING },
    address: { type: DataTypes.TEXT },
    phone: { type: DataTypes.STRING },
    email: { type: DataTypes.STRING },
    operatingHours: { type: DataTypes.STRING, defaultValue: 'Senin - Sabtu, 07:30 - 14:00' },
    picName: { type: DataTypes.STRING },
    description: { type: DataTypes.TEXT },
  },
  { tableName: 'puskesmas_profiles', timestamps: true }
);

module.exports = PuskesmasProfile;
