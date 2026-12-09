const bcrypt = require('bcryptjs');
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
const { generateScheduleTimes } = require('../utils/scheduleGenerator');
const { sendPushNotifications } = require('../utils/notificationService');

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
    const today = dayjs().format('YYYY-MM-DD');

    await ControlSchedule.update(
      { status: 'terlambat' },
      { where: { status: 'terjadwal', scheduledDate: { [Op.lt]: today } } }
    );

    const [totalPatients, activeTreatmentCount, lateControls, unconfirmedLogs, unreviewedReports, puskesmas] =
      await Promise.all([
        User.count({ where: { role: 'pasien' } }),
        PatientProfile.count({ where: { treatmentStatus: 'dalam_pengobatan' } }),
        ControlSchedule.findAll({
          where: { status: 'terlambat' },
          include: [{ model: User, as: 'patient', attributes: ['id', 'name', 'phone'] }],
          order: [['scheduledDate', 'ASC']],
        }),
        MedicationLog.findAll({
          where: { scheduledDate: today, status: { [Op.in]: ['menunggu', 'terlewat'] } },
          include: [
            { model: User, as: 'patient', attributes: ['id', 'name', 'phone'] },
            { model: Medication, as: 'medication', attributes: ['name', 'dosage'] },
          ],
          order: [['scheduledTime', 'ASC']],
        }),
        HealthReport.count({ where: { isReviewed: false } }),
        PuskesmasProfile.findOne(),
      ]);

    const unconfirmedMap = new Map();
    unconfirmedLogs.forEach((log) => {
      if (log.patient && !unconfirmedMap.has(log.patient.id)) {
        unconfirmedMap.set(log.patient.id, {
          patientId: log.patient.id,
          name: log.patient.name,
          phone: log.patient.phone,
          medicationName: log.medication?.name || 'Obat TB',
          scheduledTime: log.scheduledTime,
          status: log.status,
        });
      }
    });

    res.json({
      stats: {
        totalPatients,
        activeTreatmentCount,
        lateControlCount: lateControls.length,
        unconfirmedTodayCount: unconfirmedMap.size,
        unreviewedReports,
      },
      lateControls: lateControls.slice(0, 8),
      unconfirmedPatients: Array.from(unconfirmedMap.values()).slice(0, 8),
      puskesmas,
    });
  } catch (err) {
    res.status(500).json({ message: 'Gagal memuat dashboard admin', error: err.message });
  }
};

exports.getPatients = async (req, res) => {
  try {
    const { search, status } = req.query;
    const userWhere = { role: 'pasien' };
    if (search && search.trim()) {
      userWhere[Op.or] = [
        { name: { [Op.like]: `%${search.trim()}%` } },
        { email: { [Op.like]: `%${search.trim()}%` } },
        { phone: { [Op.like]: `%${search.trim()}%` } },
      ];
    }
    const profileWhere = status && status !== 'semua' ? { treatmentStatus: status } : undefined;

    const patients = await User.findAll({
      where: userWhere,
      attributes: { exclude: ['password'] },
      include: [
        {
          model: PatientProfile,
          as: 'profile',
          where: profileWhere,
          required: !!profileWhere,
        },
      ],
      order: [['createdAt', 'DESC']],
    });

    res.json({ patients });
  } catch (err) {
    res.status(500).json({ message: 'Gagal memuat daftar pasien', error: err.message });
  }
};

exports.createPatient = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      phone,
      nik,
      medicalRecordNumber,
      birthDate,
      gender,
      address,
      bloodType,
      allergies,
      emergencyContactName,
      emergencyContactPhone,
      diagnosis,
      tbCategory,
      treatmentPhase,
      treatmentStatus,
      treatmentStartDate,
      treatmentDurationDays,
      initialWeight,
      treatmentNotes,
    } = req.body;

    if (!name || !email) {
      return res.status(400).json({ message: 'Nama dan email pasien wajib diisi' });
    }

    const cleanEmail = String(email).trim().toLowerCase();
    const existing = await User.findOne({ where: { email: cleanEmail } });
    if (existing) return res.status(409).json({ message: 'Email sudah terdaftar' });

    const hashed = await bcrypt.hash(password || 'pasien123', 10);
    const user = await User.create({
      name: String(name).trim(),
      email: cleanEmail,
      password: hashed,
      role: 'pasien',
      phone,
    });

    const duration = Number(treatmentDurationDays) || 180;
    const start = treatmentStartDate || dayjs().format('YYYY-MM-DD');
    const end = dayjs(start).add(duration - 1, 'day').format('YYYY-MM-DD');
    const weight = initialWeight ? Number(initialWeight) : null;

    const profile = await PatientProfile.create({
      userId: user.id,
      dokterId: req.user.id,
      nik,
      medicalRecordNumber,
      birthDate: birthDate || null,
      gender: gender || null,
      address,
      bloodType,
      allergies,
      emergencyContactName,
      emergencyContactPhone,
      diagnosis: diagnosis || 'TB Paru',
      tbCategory: tbCategory || 'Kategori 1 (TB Paru)',
      treatmentPhase: treatmentPhase || 'fase_intensif',
      treatmentStatus: treatmentStatus || 'dalam_pengobatan',
      treatmentStartDate: start,
      treatmentDurationDays: duration,
      treatmentEndDate: end,
      initialWeight: Number.isNaN(weight) ? null : weight,
      latestWeight: Number.isNaN(weight) ? null : weight,
      treatmentNotes,
    });

    const safe = user.toJSON();
    delete safe.password;
    res.status(201).json({ message: 'Pasien TB berhasil ditambahkan', patient: { ...safe, profile } });
  } catch (err) {
    res.status(500).json({ message: 'Gagal menambah pasien', error: err.message });
  }
};

exports.getPatientDetail = async (req, res) => {
  try {
    const { patientId } = req.params;
    const [patient, medications, logs, healthReports, controlSchedules] = await Promise.all([
      User.findByPk(patientId, {
        attributes: { exclude: ['password'] },
        include: [{ model: PatientProfile, as: 'profile' }],
      }),
      Medication.findAll({
        where: { patientId },
        include: [{ model: MedicationSchedule, as: 'schedules' }],
        order: [['createdAt', 'DESC']],
      }),
      MedicationLog.findAll({ where: { patientId }, attributes: ['status'] }),
      HealthReport.findAll({ where: { patientId }, order: [['reportDate', 'DESC'], ['createdAt', 'DESC']], limit: 20 }),
      ControlSchedule.findAll({ where: { patientId }, order: [['scheduledDate', 'DESC']], limit: 20 }),
    ]);

    if (!patient) return res.status(404).json({ message: 'Pasien tidak ditemukan' });

    const total = logs.length;
    const diminum = logs.filter((l) => l.status === 'diminum').length;
    const terlewat = logs.filter((l) => l.status === 'terlewat').length;
    const menunggu = logs.filter((l) => l.status === 'menunggu').length;

    res.json({
      patient,
      medications,
      adherenceSummary: {
        total,
        diminum,
        terlewat,
        menunggu,
        adherenceRate: total > 0 ? Math.round((diminum / total) * 100) : 0,
      },
      healthReports: healthReports.map((r) => ({
        ...r.toJSON(),
        symptoms: safeParseArray(r.symptoms),
        sideEffects: safeParseArray(r.sideEffects),
      })),
      controlSchedules,
    });
  } catch (err) {
    res.status(500).json({ message: 'Gagal memuat detail pasien', error: err.message });
  }
};

exports.updatePatient = async (req, res) => {
  try {
    const { patientId } = req.params;
    const user = await User.findByPk(patientId);
    if (!user) return res.status(404).json({ message: 'Pasien tidak ditemukan' });

    const { name, phone, isActive, ...profileData } = req.body;
    if (name !== undefined && String(name).trim()) user.name = String(name).trim();
    if (phone !== undefined) user.phone = phone;
    if (isActive !== undefined) user.isActive = isActive;
    await user.save();

    const [profile] = await PatientProfile.findOrCreate({ where: { userId: patientId } });
    const allowedFields = [
      'nik', 'medicalRecordNumber', 'birthDate', 'gender', 'address', 'bloodType',
      'allergies', 'emergencyContactName', 'emergencyContactPhone', 'diagnosis',
      'tbCategory', 'treatmentPhase', 'treatmentStatus', 'treatmentStartDate',
      'treatmentDurationDays', 'initialWeight', 'latestWeight', 'treatmentNotes',
    ];
    allowedFields.forEach((field) => {
      if (profileData[field] !== undefined) {
        if (['initialWeight', 'latestWeight', 'treatmentDurationDays'].includes(field)) {
          const val = profileData[field] === '' || profileData[field] === null ? null : Number(profileData[field]);
          profile[field] = Number.isNaN(val) ? profile[field] : val;
        } else {
          profile[field] = profileData[field] === '' ? null : profileData[field];
        }
      }
    });

    if (profile.treatmentStartDate && profile.treatmentDurationDays) {
      profile.treatmentEndDate = dayjs(profile.treatmentStartDate)
        .add(Number(profile.treatmentDurationDays) - 1, 'day')
        .format('YYYY-MM-DD');
    }
    await profile.save();

    const updated = await User.findByPk(patientId, {
      attributes: { exclude: ['password'] },
      include: [{ model: PatientProfile, as: 'profile' }],
    });
    res.json({ message: 'Data pasien berhasil diperbarui', patient: updated });
  } catch (err) {
    res.status(500).json({ message: 'Gagal memperbarui pasien', error: err.message });
  }
};

exports.deletePatient = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.patientId);
    if (!user) return res.status(404).json({ message: 'Pasien tidak ditemukan' });
    await user.destroy();
    res.json({ message: 'Data pasien dihapus' });
  } catch (err) {
    res.status(500).json({ message: 'Gagal menghapus pasien', error: err.message });
  }
};

exports.updateTreatment = async (req, res) => {
  try {
    const { patientId } = req.params;
    const {
      diagnosis,
      tbCategory,
      treatmentPhase,
      treatmentStatus,
      treatmentStartDate,
      treatmentDurationDays,
      treatmentNotes,
    } = req.body;

    const [profile] = await PatientProfile.findOrCreate({ where: { userId: patientId } });
    const start = treatmentStartDate || profile.treatmentStartDate || dayjs().format('YYYY-MM-DD');
    const duration = Number(treatmentDurationDays || profile.treatmentDurationDays || 180);

    Object.assign(profile, {
      diagnosis: diagnosis ?? profile.diagnosis,
      tbCategory: tbCategory ?? profile.tbCategory,
      treatmentPhase: treatmentPhase ?? profile.treatmentPhase,
      treatmentStatus: treatmentStatus ?? profile.treatmentStatus,
      treatmentStartDate: start,
      treatmentDurationDays: duration,
      treatmentEndDate: dayjs(start).add(duration - 1, 'day').format('YYYY-MM-DD'),
      treatmentNotes: treatmentNotes ?? profile.treatmentNotes,
    });
    await profile.save();

    res.json({ message: 'Informasi pengobatan berhasil disimpan', profile });
  } catch (err) {
    res.status(500).json({ message: 'Gagal memperbarui pengobatan', error: err.message });
  }
};

exports.addMedication = async (req, res) => {
  try {
    const {
      patientId,
      name,
      dosage,
      frequencyPerDay,
      instructions,
      startDate,
      durationDays,
      customTimes,
    } = req.body;

    if (!patientId || !name || !durationDays) {
      return res.status(400).json({ message: 'Pasien, nama obat, dan lama pengobatan wajib diisi' });
    }

    const start = startDate || dayjs().format('YYYY-MM-DD');
    const duration = Number(durationDays);
    const freq = Number(frequencyPerDay) || (customTimes?.length || 1);
    const endDate = dayjs(start).add(duration - 1, 'day').format('YYYY-MM-DD');

    const medication = await Medication.create({
      patientId,
      dokterId: req.user.id,
      name,
      dosage,
      frequencyPerDay: freq,
      instructions,
      startDate: start,
      durationDays: duration,
      endDate,
    });

    const times =
      Array.isArray(customTimes) && customTimes.length > 0
        ? customTimes.map((t, idx) => ({
            time: typeof t === 'string' ? t : t.time,
            label: typeof t === 'string' ? `Dosis ${idx + 1}` : t.label || `Dosis ${idx + 1}`,
          }))
        : generateScheduleTimes(freq);

    const schedules = await MedicationSchedule.bulkCreate(
      times.map((t) => ({ medicationId: medication.id, time: t.time, label: t.label }))
    );

    const logDays = Math.min(duration, 180);
    const logsToCreate = [];
    for (let d = 0; d < logDays; d++) {
      const date = dayjs(start).add(d, 'day').format('YYYY-MM-DD');
      schedules.forEach((s) => {
        logsToCreate.push({
          medicationId: medication.id,
          scheduleId: s.id,
          patientId,
          scheduledDate: date,
          scheduledTime: s.time,
          status: 'menunggu',
        });
      });
    }
    await MedicationLog.bulkCreate(logsToCreate, { ignoreDuplicates: true });

    await Notification.create({
      userId: patientId,
      type: 'pengingat_obat',
      title: 'Jadwal Obat Baru Ditambahkan',
      body: `Obat ${name} (${dosage || '-'}) dijadwalkan pada ${times.map((t) => t.time.slice(0, 5)).join(', ')} selama ${duration} hari.`,
      sentById: req.user.id,
    });

    res.status(201).json({
      message: 'Obat dan jadwal minum berhasil ditambahkan',
      medication,
      schedules,
      totalRemindersGenerated: logsToCreate.length,
    });
  } catch (err) {
    res.status(500).json({ message: 'Gagal menambah obat', error: err.message });
  }
};

exports.getMedicationsByPatient = async (req, res) => {
  try {
    const medications = await Medication.findAll({
      where: { patientId: req.params.patientId },
      include: [{ model: MedicationSchedule, as: 'schedules' }],
      order: [['createdAt', 'DESC']],
    });
    res.json({ medications });
  } catch (err) {
    res.status(500).json({ message: 'Gagal memuat data obat', error: err.message });
  }
};

exports.updateScheduleTime = async (req, res) => {
  try {
    const schedule = await MedicationSchedule.findByPk(req.params.scheduleId);
    if (!schedule) return res.status(404).json({ message: 'Jadwal tidak ditemukan' });

    const { time, label } = req.body;
    schedule.time = time ?? schedule.time;
    schedule.label = label ?? schedule.label;
    await schedule.save();

    await MedicationLog.update(
      { scheduledTime: schedule.time },
      {
        where: {
          scheduleId: schedule.id,
          status: 'menunggu',
          scheduledDate: { [Op.gte]: dayjs().format('YYYY-MM-DD') },
        },
      }
    );

    res.json({ message: 'Jam minum obat diperbarui', schedule });
  } catch (err) {
    res.status(500).json({ message: 'Gagal memperbarui jam minum', error: err.message });
  }
};

exports.deactivateMedication = async (req, res) => {
  try {
    const medication = await Medication.findByPk(req.params.medicationId);
    if (!medication) return res.status(404).json({ message: 'Obat tidak ditemukan' });
    medication.isActive = !medication.isActive;
    await medication.save();
    res.json({ message: medication.isActive ? 'Obat diaktifkan kembali' : 'Obat dihentikan', medication });
  } catch (err) {
    res.status(500).json({ message: 'Gagal mengubah status obat', error: err.message });
  }
};

exports.getMedicationMonitoring = async (req, res) => {
  try {
    const today = req.query.date || dayjs().format('YYYY-MM-DD');
    const patients = await User.findAll({
      where: { role: 'pasien' },
      attributes: ['id', 'name', 'phone'],
      include: [
        { model: PatientProfile, as: 'profile', attributes: ['diagnosis', 'treatmentPhase', 'treatmentStatus', 'latestWeight'] },
        {
          model: MedicationLog,
          as: 'medicationLogs',
          where: { scheduledDate: today },
          required: false,
          include: [{ association: 'medication', attributes: ['name', 'dosage'] }],
        },
      ],
      order: [['name', 'ASC']],
    });

    res.json({ date: today, patients });
  } catch (err) {
    res.status(500).json({ message: 'Gagal memuat monitoring obat', error: err.message });
  }
};

exports.getPatientAdherence = async (req, res) => {
  try {
    const { patientId } = req.params;
    const logs = await MedicationLog.findAll({
      where: { patientId },
      include: [{ association: 'medication', attributes: ['name', 'dosage'] }],
      order: [['scheduledDate', 'DESC'], ['scheduledTime', 'DESC']],
      limit: 120,
    });
    const total = logs.length;
    const diminum = logs.filter((l) => l.status === 'diminum').length;
    const terlewat = logs.filter((l) => l.status === 'terlewat').length;
    const menunggu = logs.filter((l) => l.status === 'menunggu').length;
    res.json({
      logs,
      summary: { total, diminum, terlewat, menunggu, adherenceRate: total ? Math.round((diminum / total) * 100) : 0 },
    });
  } catch (err) {
    res.status(500).json({ message: 'Gagal memuat kepatuhan pasien', error: err.message });
  }
};

exports.getHealthReportsMonitoring = async (req, res) => {
  try {
    const { severity, reviewed } = req.query;
    const where = {};
    if (severity && severity !== 'semua') where.sideEffectSeverity = severity;
    if (reviewed === 'false') where.isReviewed = false;

    const reports = await HealthReport.findAll({
      where,
      include: [
        {
          model: User,
          as: 'patient',
          attributes: ['id', 'name', 'phone'],
          include: [{ model: PatientProfile, as: 'profile', attributes: ['initialWeight', 'latestWeight', 'treatmentPhase'] }],
        },
      ],
      order: [['createdAt', 'DESC']],
      limit: 100,
    });

    res.json({
      reports: reports.map((r) => ({
        ...r.toJSON(),
        symptoms: safeParseArray(r.symptoms),
        sideEffects: safeParseArray(r.sideEffects),
      })),
    });
  } catch (err) {
    res.status(500).json({ message: 'Gagal memuat laporan kesehatan', error: err.message });
  }
};

exports.reviewHealthReport = async (req, res) => {
  try {
    const report = await HealthReport.findByPk(req.params.reportId, {
      include: [{ model: User, as: 'patient' }],
    });
    if (!report) return res.status(404).json({ message: 'Laporan tidak ditemukan' });

    const reply = req.body.adminResponse || 'Laporan kesehatan Anda telah ditinjau oleh petugas Puskesmas.';
    report.isReviewed = true;
    report.adminResponse = reply;
    report.reviewedAt = new Date();
    await report.save();

    await Notification.create({
      userId: report.patientId,
      type: 'info_puskesmas',
      title: 'Tanggapan Puskesmas atas Laporan Kesehatan',
      body: reply,
      sentById: req.user.id,
    });

    if (report.patient?.expoPushToken) {
      await sendPushNotifications([{ to: report.patient.expoPushToken, title: 'Tanggapan Puskesmas', body: reply }]);
    }

    res.json({ message: 'Tanggapan berhasil dikirim ke pasien', report });
  } catch (err) {
    res.status(500).json({ message: 'Gagal menanggapi laporan', error: err.message });
  }
};

exports.getControlSchedules = async (req, res) => {
  try {
    const today = dayjs().format('YYYY-MM-DD');
    await ControlSchedule.update(
      { status: 'terlambat' },
      { where: { status: 'terjadwal', scheduledDate: { [Op.lt]: today } } }
    );

    const { status } = req.query;
    const where = status && status !== 'semua' ? { status } : {};

    const schedules = await ControlSchedule.findAll({
      where,
      include: [{ model: User, as: 'patient', attributes: ['id', 'name', 'phone'] }],
      order: [['scheduledDate', 'DESC'], ['scheduledTime', 'ASC']],
    });
    res.json({ schedules });
  } catch (err) {
    res.status(500).json({ message: 'Gagal memuat jadwal kontrol', error: err.message });
  }
};

exports.createControlSchedule = async (req, res) => {
  try {
    const { patientId, scheduledDate, scheduledTime, location, purpose, notes } = req.body;
    if (!patientId || !scheduledDate) {
      return res.status(400).json({ message: 'Pasien dan tanggal kontrol wajib diisi' });
    }

    const schedule = await ControlSchedule.create({
      patientId,
      createdById: req.user.id,
      scheduledDate,
      scheduledTime: scheduledTime || '08:00:00',
      location: location || 'Poli TB Puskesmas',
      purpose: purpose || 'Kontrol rutin & pengambilan OAT',
      notes,
    });

    const patient = await User.findByPk(patientId);
    const body = `Jadwal kontrol Anda pada ${dayjs(scheduledDate).format('DD MMM YYYY')} pukul ${(scheduledTime || '08:00').slice(0, 5)} di ${schedule.location}.`;
    await Notification.create({
      userId: patientId,
      type: 'pengingat_kontrol',
      title: 'Jadwal Kontrol Puskesmas Baru',
      body,
      sentById: req.user.id,
    });
    if (patient?.expoPushToken) {
      await sendPushNotifications([{ to: patient.expoPushToken, title: 'Jadwal Kontrol Baru', body }]);
    }

    res.status(201).json({ message: 'Jadwal kontrol berhasil ditambahkan', schedule });
  } catch (err) {
    res.status(500).json({ message: 'Gagal menambah jadwal kontrol', error: err.message });
  }
};

exports.updateControlSchedule = async (req, res) => {
  try {
    const schedule = await ControlSchedule.findByPk(req.params.id);
    if (!schedule) return res.status(404).json({ message: 'Jadwal kontrol tidak ditemukan' });

    const { scheduledDate, scheduledTime, location, purpose, status, notes, resultNotes } = req.body;
    Object.assign(schedule, {
      scheduledDate: scheduledDate ?? schedule.scheduledDate,
      scheduledTime: scheduledTime ?? schedule.scheduledTime,
      location: location ?? schedule.location,
      purpose: purpose ?? schedule.purpose,
      status: status ?? schedule.status,
      notes: notes ?? schedule.notes,
      resultNotes: resultNotes ?? schedule.resultNotes,
    });
    if (status === 'hadir' && !schedule.attendedAt) schedule.attendedAt = new Date();
    await schedule.save();

    res.json({ message: 'Jadwal kontrol diperbarui', schedule });
  } catch (err) {
    res.status(500).json({ message: 'Gagal memperbarui jadwal kontrol', error: err.message });
  }
};

exports.deleteControlSchedule = async (req, res) => {
  try {
    const schedule = await ControlSchedule.findByPk(req.params.id);
    if (!schedule) return res.status(404).json({ message: 'Jadwal kontrol tidak ditemukan' });
    await schedule.destroy();
    res.json({ message: 'Jadwal kontrol dihapus' });
  } catch (err) {
    res.status(500).json({ message: 'Gagal menghapus jadwal kontrol', error: err.message });
  }
};

exports.getReports = async (req, res) => {
  try {
    const patients = await User.findAll({
      where: { role: 'pasien' },
      attributes: ['id', 'name', 'email', 'phone'],
      include: [
        { model: PatientProfile, as: 'profile' },
        { model: MedicationLog, as: 'medicationLogs', attributes: ['status'] },
        { model: ControlSchedule, as: 'controlSchedules', attributes: ['status', 'scheduledDate'] },
      ],
      order: [['name', 'ASC']],
    });

    const rows = patients.map((p) => {
      const logs = p.medicationLogs || [];
      const takenCount = logs.filter((l) => l.status === 'diminum').length;
      const missedCount = logs.filter((l) => l.status === 'terlewat').length;
      const adherenceRate = logs.length > 0 ? Math.round((takenCount / logs.length) * 100) : 0;

      const initW = p.profile?.initialWeight;
      const latW = p.profile?.latestWeight;
      const weightDelta = initW != null && latW != null ? Number((latW - initW).toFixed(1)) : null;

      const durationDays = p.profile?.treatmentDurationDays || 180;
      const elapsedDays = p.profile?.treatmentStartDate
        ? Math.max(0, Math.min(durationDays, dayjs().diff(dayjs(p.profile.treatmentStartDate), 'day') + 1))
        : 0;

      return {
        id: p.id,
        name: p.name,
        phone: p.phone || '-',
        nik: p.profile?.nik || '-',
        medicalRecordNumber: p.profile?.medicalRecordNumber || '-',
        diagnosis: p.profile?.diagnosis || 'TB Paru',
        tbCategory: p.profile?.tbCategory || 'Kategori 1',
        phase: p.profile?.treatmentPhase || 'fase_intensif',
        status: p.profile?.treatmentStatus || 'dalam_pengobatan',
        startDate: p.profile?.treatmentStartDate || null,
        durationDays,
        elapsedDays,
        progressPercent: durationDays > 0 ? Math.round((elapsedDays / durationDays) * 100) : 0,
        initialWeight: initW ?? null,
        latestWeight: latW ?? null,
        weightDelta,
        adherenceRate,
        takenCount,
        missedCount,
        totalLogs: logs.length,
        attendedControls: (p.controlSchedules || []).filter((c) => c.status === 'hadir').length,
        lateControls: (p.controlSchedules || []).filter((c) => c.status === 'terlambat').length,
      };
    });

    const avgAdherence = rows.length
      ? Math.round(rows.reduce((sum, r) => sum + r.adherenceRate, 0) / rows.length)
      : 0;

    res.json({
      summary: {
        totalPatients: rows.length,
        activeCount: rows.filter((r) => r.status === 'dalam_pengobatan').length,
        completedCount: rows.filter((r) => r.status === 'sembuh' || r.status === 'pengobatan_lengkap').length,
        droppedCount: rows.filter((r) => r.status === 'putus_berobat').length,
        avgAdherence,
      },
      patients: rows,
    });
  } catch (err) {
    res.status(500).json({ message: 'Gagal memuat laporan', error: err.message });
  }
};

exports.broadcastNotification = async (req, res) => {
  try {
    const { title, body, patientId } = req.body;
    if (!title || !body) return res.status(400).json({ message: 'Judul dan isi informasi wajib diisi' });

    const targets = patientId
      ? await User.findAll({ where: { id: patientId } })
      : await User.findAll({ where: { role: 'pasien', isActive: true } });

    await Notification.bulkCreate(
      targets.map((u) => ({
        userId: u.id,
        type: 'info_puskesmas',
        title,
        body,
        sentById: req.user.id,
      }))
    );

    await sendPushNotifications(
      targets.filter((u) => u.expoPushToken).map((u) => ({ to: u.expoPushToken, title, body }))
    );

    res.status(201).json({ message: `Informasi berhasil dikirim ke ${targets.length} pasien` });
  } catch (err) {
    res.status(500).json({ message: 'Gagal mengirim informasi', error: err.message });
  }
};

exports.getPuskesmasProfile = async (req, res) => {
  try {
    let profile = await PuskesmasProfile.findOne();
    if (!profile) {
      profile = await PuskesmasProfile.create({
        name: 'Puskesmas TB Care',
        operatingHours: 'Senin - Sabtu, 07:30 - 14:00',
      });
    }
    res.json({ puskesmas: profile });
  } catch (err) {
    res.status(500).json({ message: 'Gagal memuat profil Puskesmas', error: err.message });
  }
};

exports.updatePuskesmasProfile = async (req, res) => {
  try {
    let profile = await PuskesmasProfile.findOne();
    if (!profile) {
      profile = await PuskesmasProfile.create(req.body);
    } else {
      Object.assign(profile, req.body);
      await profile.save();
    }
    res.json({ message: 'Profil Puskesmas berhasil diperbarui', puskesmas: profile });
  } catch (err) {
    res.status(500).json({ message: 'Gagal menyimpan profil Puskesmas', error: err.message });
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    const { role } = req.query;
    const where = role ? { role } : { role: { [Op.in]: ['admin', 'dokter'] } };
    const users = await User.findAll({ where, attributes: { exclude: ['password'] }, order: [['createdAt', 'DESC']] });
    res.json({ users });
  } catch (err) {
    res.status(500).json({ message: 'Gagal memuat daftar admin', error: err.message });
  }
};

exports.createUser = async (req, res) => {
  try {
    const { name, email, password, role, phone } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Nama, email, dan kata sandi wajib diisi' });
    }
    const cleanEmail = String(email).trim().toLowerCase();
    const existing = await User.findOne({ where: { email: cleanEmail } });
    if (existing) return res.status(409).json({ message: 'Email sudah terdaftar' });

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: String(name).trim(),
      email: cleanEmail,
      password: hashed,
      role: role || 'admin',
      phone,
    });
    const safe = user.toJSON();
    delete safe.password;
    res.status(201).json({ message: 'Akun admin berhasil dibuat', user: safe });
  } catch (err) {
    res.status(500).json({ message: 'Gagal membuat akun admin', error: err.message });
  }
};

exports.updateUser = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ message: 'User tidak ditemukan' });
    const { name, phone, isActive, role } = req.body;
    if (name !== undefined) user.name = name;
    if (phone !== undefined) user.phone = phone;
    if (isActive !== undefined) user.isActive = isActive;
    if (role !== undefined) user.role = role;
    await user.save();
    const safe = user.toJSON();
    delete safe.password;
    res.json({ message: 'Akun diperbarui', user: safe });
  } catch (err) {
    res.status(500).json({ message: 'Gagal memperbarui akun', error: err.message });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    if (req.params.id === req.user.id) {
      return res.status(400).json({ message: 'Tidak dapat menghapus akun yang sedang digunakan' });
    }
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ message: 'User tidak ditemukan' });
    await user.destroy();
    res.json({ message: 'Akun berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ message: 'Gagal menghapus akun', error: err.message });
  }
};
