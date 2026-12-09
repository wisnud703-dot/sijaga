const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Notification = sequelize.define(
  'Notification',
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    userId: { type: DataTypes.UUID, allowNull: false },
    type: {
      type: DataTypes.ENUM('pengingat_obat', 'pengingat_kontrol', 'info_puskesmas'),
      defaultValue: 'info_puskesmas',
    },
    title: { type: DataTypes.STRING, allowNull: false },
    body: { type: DataTypes.TEXT, allowNull: false },
    isRead: { type: DataTypes.BOOLEAN, defaultValue: false },
    sentById: { type: DataTypes.UUID, allowNull: true },
  },
  { tableName: 'notifications', timestamps: true }
);

module.exports = Notification;
