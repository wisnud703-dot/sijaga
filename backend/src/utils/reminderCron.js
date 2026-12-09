const cron = require('node-cron');
const dayjs = require('dayjs');
const { Op } = require('sequelize');
const { MedicationLog, ControlSchedule, Notification, User } = require('../models');
const { sendPushNotifications } = require('./notificationService');

function startReminderCron() {
  cron.schedule('* * * * *', async () => {
    try {
      const now = dayjs();
      const today = now.format('YYYY-MM-DD');
      const currentTime = now.format('HH:mm:00');

      const dueLogs = await MedicationLog.findAll({
        where: { scheduledDate: today, scheduledTime: currentTime, status: 'menunggu' },
        include: [{ association: 'medication', attributes: ['name', 'dosage', 'instructions'] }],
      });
      if (dueLogs.length === 0) return;

      const patientIds = [...new Set(dueLogs.map((l) => l.patientId))];
      const patients = await User.findAll({ where: { id: patientIds } });
      const tokenByPatient = Object.fromEntries(patients.map((p) => [p.id, p.expoPushToken]));

      await Notification.bulkCreate(
        dueLogs.map((log) => ({
          userId: log.patientId,
          type: 'pengingat_obat',
          title: 'Waktunya Minum Obat TB',
          body: `${log.medication?.name || 'Obat TB'}${log.medication?.dosage ? ' - ' + log.medication.dosage : ''}. Jangan lupa konfirmasi setelah diminum.`,
        }))
      );

      const messages = dueLogs
        .filter((log) => tokenByPatient[log.patientId])
        .map((log) => ({
          to: tokenByPatient[log.patientId],
          title: 'Waktunya Minum Obat TB',
          body: `${log.medication?.name || 'Obat TB'}${log.medication?.dosage ? ' - ' + log.medication.dosage : ''}`,
          data: { logId: log.id, type: 'pengingat_obat' },
        }));

      await sendPushNotifications(messages);
    } catch (err) {
      console.error('Reminder cron error:', err.message);
    }
  });

  cron.schedule('*/5 * * * *', async () => {
    try {
      const cutoff = dayjs().subtract(45, 'minute');
      const today = cutoff.format('YYYY-MM-DD');
      const cutoffTime = cutoff.format('HH:mm:00');

      await MedicationLog.update(
        { status: 'terlewat' },
        {
          where: {
            status: 'menunggu',
            [Op.or]: [
              { scheduledDate: { [Op.lt]: today } },
              { scheduledDate: today, scheduledTime: { [Op.lt]: cutoffTime } },
            ],
          },
        }
      );
    } catch (err) {
      console.error('Mark-missed cron error:', err.message);
    }
  });

  cron.schedule('0 7 * * *', async () => {
    try {
      const today = dayjs().format('YYYY-MM-DD');
      const tomorrow = dayjs().add(1, 'day').format('YYYY-MM-DD');

      await ControlSchedule.update(
        { status: 'terlambat' },
        { where: { status: 'terjadwal', scheduledDate: { [Op.lt]: today } } }
      );

      const upcoming = await ControlSchedule.findAll({
        where: { status: 'terjadwal', scheduledDate: { [Op.in]: [today, tomorrow] } },
        include: [{ model: User, as: 'patient', attributes: ['id', 'name', 'expoPushToken'] }],
      });

      for (const item of upcoming) {
        const isToday = item.scheduledDate === today;
        const title = isToday ? 'Pengingat Kontrol Hari Ini' : 'Pengingat Kontrol Besok';
        const body = `Jadwal kontrol TB di ${item.location} pada ${dayjs(item.scheduledDate).format('DD MMM YYYY')} pukul ${item.scheduledTime.slice(0, 5)}.`;
        await Notification.create({ userId: item.patientId, type: 'pengingat_kontrol', title, body });
        if (item.patient?.expoPushToken) {
          await sendPushNotifications([{ to: item.patient.expoPushToken, title, body, data: { type: 'pengingat_kontrol' } }]);
        }
      }
    } catch (err) {
      console.error('Control schedule cron error:', err.message);
    }
  });
}

module.exports = { startReminderCron };
