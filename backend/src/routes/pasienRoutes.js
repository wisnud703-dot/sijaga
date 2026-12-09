const router = require('express').Router();
const pasienController = require('../controllers/pasienController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate, authorize('pasien'));

router.get('/dashboard', pasienController.getDashboard);
router.get('/profile', pasienController.getMyProfile);
router.get('/schedule/today', pasienController.getTodaySchedule);
router.get('/history', pasienController.getMyHistory);
router.put('/logs/:logId/confirm', pasienController.confirmTaken);
router.get('/health-reports', pasienController.getMyHealthReports);
router.post('/health-reports', pasienController.createHealthReport);
router.get('/control-schedules', pasienController.getMyControlSchedules);
router.get('/notifications', pasienController.getMyNotifications);
router.put('/notifications/read-all', pasienController.markAllNotificationsRead);
router.put('/notifications/:id/read', pasienController.markNotificationRead);

module.exports = router;
