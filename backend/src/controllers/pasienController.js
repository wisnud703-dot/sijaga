const dayjs = require('dayjs');
const { Op } = require('sequelize');
const {
  User,
  PatientProfile,
  Medication,
  MedicationSchedule,
  MedicationLog,
  HealthReport,
  ControlSchedule,
  Notification,
  PuskesmasProfile,
} = require('../models');

function safeParseArray(val) {
  if (!val) return [];
  if (Array.isArray(val)) return val;
  try {
    const parsed = JSON.parse(val);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

exports.getDashboard = async (req, res) => {
  try {
    const patientId = req.user.id;
    const today = dayjs().format('YYYY-MM-DD');
    const nowTime = dayjs().format('HH:mm:ss');

    await ControlSchedule.update(
      { status: 'terlambat' },
      { where: { patientId, status: 'terjadwal', scheduledDate: { [Op.lt]: today } } }
    );

    const [profile, todayLogs, allLogs, nextControl, unreadNotifications, puskesmas] = await Promise.all([
      PatientProfile.findOne({ where: { userId: patientId } }),
      MedicationLog.findAll({
        where: { patientId, scheduledDate: today },
        include: [{ association: 'medication', attributes: ['id', 'name', 'dosage', 'instructions'] }],
        order: [['scheduledTime', 'ASC']],
      }),
      MedicationLog.findAll({ where: { patientId }, attributes: ['status'] }),
      ControlSchedule.findOne({
        where: { patientId, status: { [Op.in]: ['terjadwal', 'terlambat'] } },
        order: [['scheduledDate', 'ASC'], ['scheduledTime', 'ASC']],
      }),
      Notification.count({ where: { userId: patientId, isRead: false } }),
      PuskesmasProfile.findOne(),
    ]);

    const nextMedication =
      todayLogs.find((l) => l.status === 'menunggu' && l.scheduledTime >= nowTime) ||
      todayLogs.find((l) => l.status === 'menunggu') ||
      null;

    const totalLogs = allLogs.length;
    const takenLogs = allLogs.filter((l) => l.status === 'diminum').length;
    const adherenceRate = totalLogs > 0 ? Math.round((takenLogs / totalLogs) * 100) : 0;

    const durationDays = profile?.treatmentDurationDays || 180;
    let elapsedDays = 0;
    if (profile?.treatmentStartDate) {
      elapsedDays = Math.max(0, Math.min(durationDays, dayjs().diff(dayjs(profile.treatmentStartDate), 'day') + 1));
    }

    res.json({
      treatment: {
        diagnosis: profile?.diagnosis || 'Belum ditetapkan oleh Puskesmas',
        tbCategory: profile?.tbCategory || 'Kategori 1 (TB Paru)',
        phase: profile?.treatmentPhase || 'fase_intensif',
        status: profile?.treatmentStatus || 'dalam_pengobatan',
        startDate: profile?.treatmentStartDate || null,
        endDate: profile?.treatmentEndDate || null,
        durationDays,
        elapsedDays,
        progressPercent: durationDays > 0 ? Math.min(100, Math.round((elapsedDays / durationDays) * 100)) : 0,
        adherenceRate,
        latestWeight: profile?.latestWeight ?? profile?.initialWeight ?? null,
      },
      todaySummary: {
        total: todayLogs.length,
        taken: todayLogs.filter((l) => l.status === 'diminum').length,
        pending: todayLogs.filter((l) => l.status === 'menunggu').length,
        missed: todayLogs.filter((l) => l.status === 'terlewat').length,
      },
      nextMedication,
      todayLogs,
      nextControl,
      unreadNotifications,
      puskesmas,
    });
  } catch (err) {
    res.status(500).json({ message: 'Gagal memuat dashboard pasien', error: err.message });
  }
};

exports.getMyProfile = async (req, res) => {
  try {
    const [user, medications, puskesmas] = await Promise.all([
      User.findByPk(req.user.id, {
        attributes: { exclude: ['password'] },
        include: [{ model: PatientProfile, as: 'profile' }],
      }),
      Medication.findAll({
        where: { patientId: req.user.id, isActive: true },
        include: [{ model: MedicationSchedule, as: 'schedules' }],
        order: [['createdAt', 'DESC']],
      }),
      PuskesmasProfile.findOne(),
    ]);
    res.json({ user, medications, puskesmas });
  } catch (err) {
    res.status(500).json({ message: 'Gagal memuat profil', error: err.message });
  }
};

exports.getTodaySchedule = async (req, res) => {
  try {
    const today = dayjs().format('YYYY-MM-DD');
    const [logs, medications] = await Promise.all([
      MedicationLog.findAll({
        where: { patientId: req.user.id, scheduledDate: today },
        include: [{ association: 'medication', attributes: ['id', 'name', 'dosage', 'instructions'] }],
        order: [['scheduledTime', 'ASC']],
      }),
      Medication.findAll({
        where: { patientId: req.user.id, isActive: true },
        include: [{ model: MedicationSchedule, as: 'schedules' }],
        order: [['createdAt', 'DESC']],
      }),
    ]);
    res.json({ date: today, logs, medications });
  } catch (err) {
    res.status(500).json({ message: 'Gagal memuat jadwal obat', error: err.message });
  }
};

exports.getMyHistory = async (req, res) => {
  try {
    const { status, from, to } = req.query;
    const where = { patientId: req.user.id };
    if (status && status !== 'semua') where.status = status;
    if (from && to) where.scheduledDate = { [Op.between]: [from, to] };

    const logs = await MedicationLog.findAll({
      where,
      include: [{ association: 'medication', attributes: ['name', 'dosage'] }],
      order: [['scheduledDate', 'DESC'], ['scheduledTime', 'DESC']],
      limit: 120,
    });

    const total = logs.length;
    const diminum = logs.filter((l) => l.status === 'diminum').length;
    const terlewat = logs.filter((l) => l.status === 'terlewat').length;
    const menunggu = logs.filter((l) => l.status === 'menunggu').length;
    const adherenceRate = total > 0 ? Math.round((diminum / total) * 100) : 0;

    res.json({ logs, summary: { total, diminum, terlewat, menunggu, adherenceRate } });
  } catch (err) {
    res.status(500).json({ message: 'Gagal memuat riwayat obat', error: err.message });
  }
};

exports.confirmTaken = async (req, res) => {
  try {
    const log = await MedicationLog.findByPk(req.params.logId);
    if (!log) return res.status(404).json({ message: 'Jadwal obat tidak ditemukan' });
    if (log.patientId !== req.user.id) {
      return res.status(403).json({ message: 'Bukan jadwal Anda' });
    }
    log.status = 'diminum';
    log.takenAt = new Date();
    if (req.body && req.body.notes) log.notes = req.body.notes;
    await log.save();
    res.json({ message: 'Berhasil dicatat, terima kasih sudah minum obat tepat waktu!', log });
  } catch (err) {
    res.status(500).json({ message: 'Gagal mencatat konfirmasi', error: err.message });
  }
};

exports.getMyHealthReports = async (req, res) => {
  try {
    const [reports, profile] = await Promise.all([
      HealthReport.findAll({
        where: { patientId: req.user.id },
        order: [['reportDate', 'DESC'], ['createdAt', 'DESC']],
        limit: 50,
      }),
      PatientProfile.findOne({ where: { userId: req.user.id } }),
    ]);

    const formatted = reports.map((r) => ({
      ...r.toJSON(),
      symptoms: safeParseArray(r.symptoms),
      sideEffects: safeParseArray(r.sideEffects),
    }));

    res.json({
      reports: formatted,
      weightSummary: {
        initialWeight: profile?.initialWeight ?? null,
        latestWeight: profile?.latestWeight ?? null,
      },
    });
  } catch (err) {
    res.status(500).json({ message: 'Gagal memuat laporan kesehatan', error: err.message });
  }
};

exports.createHealthReport = async (req, res) => {
  try {
    const {
      symptoms = [],
      symptomNotes = '',
      weightKg,
      sideEffects = [],
      sideEffectSeverity = 'tidak_ada',
      sideEffectNotes = '',
    } = req.body;

    const numericWeight = weightKg !== undefined && weightKg !== '' && weightKg !== null ? Number(weightKg) : null;

    const report = await HealthReport.create({
      patientId: req.user.id,
      reportDate: dayjs().format('YYYY-MM-DD'),
      symptoms: JSON.stringify(Array.isArray(symptoms) ? symptoms : []),
      symptomNotes,
      weightKg: Number.isNaN(numericWeight) ? null : numericWeight,
      sideEffects: JSON.stringify(Array.isArray(sideEffects) ? sideEffects : []),
      sideEffectSeverity,
      sideEffectNotes,
    });

    if (numericWeight && !Number.isNaN(numericWeight)) {
      const [profile] = await PatientProfile.findOrCreate({ where: { userId: req.user.id } });
      if (!profile.initialWeight) profile.initialWeight = numericWeight;
      profile.latestWeight = numericWeight;
      await profile.save();
    }

    res.status(201).json({
      message: 'Laporan kesehatan berhasil dikirim ke Puskesmas',
      report: {
        ...report.toJSON(),
        symptoms: safeParseArray(report.symptoms),
        sideEffects: safeParseArray(report.sideEffects),
      },
    });
  } catch (err) {
    res.status(500).json({ message: 'Gagal mengirim laporan kesehatan', error: err.message });
  }
};

exports.getMyControlSchedules = async (req, res) => {
  try {
    const today = dayjs().format('YYYY-MM-DD');
    await ControlSchedule.update(
      { status: 'terlambat' },
      { where: { patientId: req.user.id, status: 'terjadwal', scheduledDate: { [Op.lt]: today } } }
    );

    const schedules = await ControlSchedule.findAll({
      where: { patientId: req.user.id },
      order: [['scheduledDate', 'DESC'], ['scheduledTime', 'ASC']],
    });
    res.json({ schedules });
  } catch (err) {
    res.status(500).json({ message: 'Gagal memuat jadwal kontrol', error: err.message });
  }
};

exports.getMyNotifications = async (req, res) => {
  try {
    const { type } = req.query;
    const where = { userId: req.user.id };
    if (type && type !== 'semua') where.type = type;

    const [notifications, unreadCount] = await Promise.all([
      Notification.findAll({ where, order: [['createdAt', 'DESC']], limit: 80 }),
      Notification.count({ where: { userId: req.user.id, isRead: false } }),
    ]);
    res.json({ notifications, unreadCount });
  } catch (err) {
    res.status(500).json({ message: 'Gagal memuat notifikasi', error: err.message });
  }
};

exports.markNotificationRead = async (req, res) => {
  try {
    await Notification.update({ isRead: true }, { where: { id: req.params.id, userId: req.user.id } });
    res.json({ message: 'Notifikasi ditandai sudah dibaca' });
  } catch (err) {
    res.status(500).json({ message: 'Gagal memperbarui notifikasi', error: err.message });
  }
};

exports.markAllNotificationsRead = async (req, res) => {
  try {
    await Notification.update({ isRead: true }, { where: { userId: req.user.id, isRead: false } });
    res.json({ message: 'Semua notifikasi ditandai sudah dibaca' });
  } catch (err) {
    res.status(500).json({ message: 'Gagal memperbarui notifikasi', error: err.message });
  }
};
