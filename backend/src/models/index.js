const sequelize = require('../config/database');
const User = require('./User');
const PatientProfile = require('./PatientProfile');
const Medication = require('./Medication');
const MedicationSchedule = require('./MedicationSchedule');
const MedicationLog = require('./MedicationLog');
const HealthReport = require('./HealthReport');
const ControlSchedule = require('./ControlSchedule');
const Notification = require('./Notification');
const PuskesmasProfile = require('./PuskesmasProfile');

User.hasOne(PatientProfile, { foreignKey: 'userId', as: 'profile', onDelete: 'CASCADE' });
PatientProfile.belongsTo(User, { foreignKey: 'userId', as: 'user' });
PatientProfile.belongsTo(User, { foreignKey: 'dokterId', as: 'dokter' });

User.hasMany(Medication, { foreignKey: 'patientId', as: 'medications', onDelete: 'CASCADE' });
Medication.belongsTo(User, { foreignKey: 'patientId', as: 'patient' });
Medication.belongsTo(User, { foreignKey: 'dokterId', as: 'dokter' });

Medication.hasMany(MedicationSchedule, { foreignKey: 'medicationId', as: 'schedules', onDelete: 'CASCADE' });
MedicationSchedule.belongsTo(Medication, { foreignKey: 'medicationId', as: 'medication' });

Medication.hasMany(MedicationLog, { foreignKey: 'medicationId', as: 'logs', onDelete: 'CASCADE' });
MedicationLog.belongsTo(Medication, { foreignKey: 'medicationId', as: 'medication' });

MedicationSchedule.hasMany(MedicationLog, { foreignKey: 'scheduleId', as: 'logs', onDelete: 'CASCADE' });
MedicationLog.belongsTo(MedicationSchedule, { foreignKey: 'scheduleId', as: 'schedule' });

User.hasMany(MedicationLog, { foreignKey: 'patientId', as: 'medicationLogs', onDelete: 'CASCADE' });
MedicationLog.belongsTo(User, { foreignKey: 'patientId', as: 'patient' });

User.hasMany(HealthReport, { foreignKey: 'patientId', as: 'healthReports', onDelete: 'CASCADE' });
HealthReport.belongsTo(User, { foreignKey: 'patientId', as: 'patient' });

User.hasMany(ControlSchedule, { foreignKey: 'patientId', as: 'controlSchedules', onDelete: 'CASCADE' });
ControlSchedule.belongsTo(User, { foreignKey: 'patientId', as: 'patient' });
ControlSchedule.belongsTo(User, { foreignKey: 'createdById', as: 'createdBy' });

User.hasMany(Notification, { foreignKey: 'userId', as: 'notifications', onDelete: 'CASCADE' });
Notification.belongsTo(User, { foreignKey: 'userId', as: 'user' });

module.exports = {
  sequelize,
  User,
  PatientProfile,
  Medication,
  MedicationSchedule,
  MedicationLog,
  HealthReport,
  ControlSchedule,
  Notification,
  PuskesmasProfile,
};
