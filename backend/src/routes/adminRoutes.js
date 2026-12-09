const router = require('express').Router();
const adminController = require('../controllers/adminController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate, authorize('admin', 'dokter'));

router.get('/dashboard', adminController.getDashboard);
router.get('/patients', adminController.getPatients);
router.post('/patients', adminController.createPatient);
router.get('/patients/:patientId', adminController.getPatientDetail);
router.put('/patients/:patientId', adminController.updatePatient);
router.delete('/patients/:patientId', adminController.deletePatient);
router.put('/patients/:patientId/treatment', adminController.updateTreatment);
router.post('/medications', adminController.addMedication);
router.get('/medications/patient/:patientId', adminController.getMedicationsByPatient);
router.put('/medications/schedule/:scheduleId', adminController.updateScheduleTime);
router.put('/medications/:medicationId/deactivate', adminController.deactivateMedication);
router.get('/monitoring/medications', adminController.getMedicationMonitoring);
router.get('/patients/:patientId/adherence', adminController.getPatientAdherence);
router.get('/monitoring/health-reports', adminController.getHealthReportsMonitoring);
router.put('/monitoring/health-reports/:reportId/review', adminController.reviewHealthReport);
router.get('/control-schedules', adminController.getControlSchedules);
router.post('/control-schedules', adminController.createControlSchedule);
router.put('/control-schedules/:id', adminController.updateControlSchedule);
router.delete('/control-schedules/:id', adminController.deleteControlSchedule);
router.get('/reports', adminController.getReports);
router.post('/notifications/broadcast', adminController.broadcastNotification);
router.get('/puskesmas', adminController.getPuskesmasProfile);
router.put('/puskesmas', adminController.updatePuskesmasProfile);
router.get('/users', adminController.getAllUsers);
router.post('/users', adminController.createUser);
router.put('/users/:id', adminController.updateUser);
router.delete('/users/:id', adminController.deleteUser);

module.exports = router;
