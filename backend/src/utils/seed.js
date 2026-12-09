require('dotenv').config();
const bcrypt = require('bcryptjs');
const dayjs = require('dayjs');
const {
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
} = require('../models');

(async () => {
  try {
    await sequelize.sync({ alter: true });

    let puskesmas = await PuskesmasProfile.findOne();
    if (!puskesmas) {
      puskesmas = await PuskesmasProfile.create({
        name: 'Puskesmas TB Care Sehat',
        code: 'PKM-TBC-001',
        address: 'Jl. Kesehatan No. 12, Kec. Negara, Kab. Jembrana',
        phone: '(0365) 41234',
        email: 'poli.tb@puskesmas-tbcare.id',
        operatingHours: 'Senin - Sabtu, 07:30 - 14:00 WITA',
        picName: 'dr. Ni Putu Sari Dewi',
        description: 'Unit Pelayanan & Pemantauan Pengobatan Tuberkulosis (DOTS) Terpadu.',
      });
    }

    let admin = await User.findOne({ where: { email: 'admin@tbcare.app' } });
    if (!admin) {
      admin = await User.create({
        name: 'Admin Puskesmas TB Care',
        email: 'admin@tbcare.app',
        password: await bcrypt.hash('admin123', 10),
        role: 'admin',
        phone: '081234567890',
      });
    }

    let pasien = await User.findOne({ where: { email: 'pasien@tbcare.app' } });
    if (!pasien) {
      pasien = await User.create({
        name: 'Budi Santoso',
        email: 'pasien@tbcare.app',
        password: await bcrypt.hash('pasien123', 10),
        role: 'pasien',
        phone: '081987654321',
      });

      const startDate = dayjs().subtract(14, 'day').format('YYYY-MM-DD');
      await PatientProfile.create({
        userId: pasien.id,
        dokterId: admin.id,
        nik: '5101011205920001',
        medicalRecordNumber: 'RM-TB-2026-001',
        birthDate: '1992-05-12',
        gender: 'L',
        address: 'Jl. Merdeka No. 45, Banjar Tengah',
        bloodType: 'O',
        allergies: 'Tidak ada',
        emergencyContactName: 'Siti Aminah (Istri)',
        emergencyContactPhone: '081223344556',
        diagnosis: 'TB Paru Terkonfirmasi Bakteriologis',
        tbCategory: 'Kategori 1 (2RHZE / 4R3H3)',
        treatmentPhase: 'fase_intensif',
        treatmentStatus: 'dalam_pengobatan',
        treatmentStartDate: startDate,
        treatmentDurationDays: 180,
        treatmentEndDate: dayjs(startDate).add(179, 'day').format('YYYY-MM-DD'),
        initialWeight: 54.0,
        latestWeight: 55.2,
        treatmentNotes: 'Minum OAT KDT 4 tablet setiap pagi 1 jam sebelum makan.',
      });

      const med = await Medication.create({
        patientId: pasien.id,
        dokterId: admin.id,
        name: 'OAT KDT 4FDC (RHZE)',
        dosage: '4 Tablet',
        frequencyPerDay: 1,
        instructions: 'Diminum pagi hari sebelum makan dengan air putih',
        startDate,
        durationDays: 56,
        endDate: dayjs(startDate).add(55, 'day').format('YYYY-MM-DD'),
      });

      const sched = await MedicationSchedule.create({
        medicationId: med.id,
        time: '07:00:00',
        label: 'Pagi',
      });

      const logs = [];
      for (let d = -3; d <= 7; d++) {
        const dt = dayjs().add(d, 'day').format('YYYY-MM-DD');
        logs.push({
          medicationId: med.id,
          scheduleId: sched.id,
          patientId: pasien.id,
          scheduledDate: dt,
          scheduledTime: '07:00:00',
          status: d < 0 ? 'diminum' : 'menunggu',
          takenAt: d < 0 ? dayjs().add(d, 'day').hour(7).minute(10).toDate() : null,
        });
      }
      await MedicationLog.bulkCreate(logs, { ignoreDuplicates: true });

      await HealthReport.create({
        patientId: pasien.id,
        reportDate: dayjs().subtract(1, 'day').format('YYYY-MM-DD'),
        symptoms: JSON.stringify(['Batuk berkurang', 'Nafsu makan membaik']),
        symptomNotes: 'Tidur sudah lebih nyenyak.',
        weightKg: 55.2,
        sideEffects: JSON.stringify(['Urin kemerahan']),
        sideEffectSeverity: 'ringan',
        sideEffectNotes: 'Urin agak merah setelah minum obat pagi.',
        isReviewed: true,
        adminResponse: 'Urin kemerahan adalah efek normal dari Rifampisin. Lanjutkan obat secara teratur.',
        reviewedAt: new Date(),
      });

      await ControlSchedule.bulkCreate([
        {
          patientId: pasien.id,
          createdById: admin.id,
          scheduledDate: dayjs().subtract(14, 'day').format('YYYY-MM-DD'),
          scheduledTime: '08:30:00',
          location: 'Poli TB Puskesmas TB Care',
          purpose: 'Pemeriksaan awal & pemberian OAT Tahap 1',
          status: 'hadir',
          attendedAt: dayjs().subtract(14, 'day').toDate(),
          resultNotes: 'BB 54 kg, OAT 2 minggu diberikan.',
        },
        {
          patientId: pasien.id,
          createdById: admin.id,
          scheduledDate: dayjs().add(3, 'day').format('YYYY-MM-DD'),
          scheduledTime: '08:30:00',
          location: 'Poli TB Puskesmas TB Care',
          purpose: 'Kontrol rutin & pengambilan OAT lanjutan',
          status: 'terjadwal',
          notes: 'Bawa kartu kontrol dan sisa kemasan obat.',
        },
      ]);

      await Notification.bulkCreate([
        {
          userId: pasien.id,
          type: 'pengingat_obat',
          title: 'Pengingat Minum Obat TB',
          body: 'Jangan lupa minum OAT KDT 4FDC (4 Tablet) pukul 07:00 dan konfirmasi di aplikasi.',
        },
        {
          userId: pasien.id,
          type: 'pengingat_kontrol',
          title: 'Jadwal Kontrol 3 Hari Lagi',
          body: 'Anda terjadwal kontrol ke Poli TB Puskesmas pada ' + dayjs().add(3, 'day').format('DD MMM YYYY') + ' pukul 08:30.',
        },
        {
          userId: pasien.id,
          type: 'info_puskesmas',
          title: 'Informasi dari Puskesmas TB Care',
          body: 'Pastikan ventilasi rumah terbuka di pagi hari dan konsumsi makanan bergizi tinggi protein.',
          sentById: admin.id,
        },
      ]);
    }

    console.log('Seeding TB Care selesai.');
    process.exit(0);
  } catch (err) {
    console.error('Seeding gagal:', err);
    process.exit(1);
  }
})();
