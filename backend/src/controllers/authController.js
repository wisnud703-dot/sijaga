const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User, PatientProfile, PuskesmasProfile } = require('../models');
const { JWT_SECRET } = require('../middleware/auth');

function signToken(user) {
  return jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

function sanitize(user) {
  if (!user) return null;
  const obj = user.toJSON ? user.toJSON() : { ...user };
  delete obj.password;
  return obj;
}

exports.register = async (req, res) => {
  try {
    const { name, email, password, role, phone } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Nama, email, dan kata sandi wajib diisi' });
    }
    const cleanEmail = String(email).trim().toLowerCase();
    const existing = await User.findOne({ where: { email: cleanEmail } });
    if (existing) return res.status(409).json({ message: 'Email sudah terdaftar' });

    const hashed = await bcrypt.hash(password, 10);
    const finalRole = role || 'pasien';
    const user = await User.create({ name, email: cleanEmail, password: hashed, role: finalRole, phone });

    if (finalRole === 'pasien') {
      await PatientProfile.create({ userId: user.id });
    }

    const fullUser = await User.findByPk(user.id, { include: [{ model: PatientProfile, as: 'profile' }] });
    const token = signToken(user);
    res.status(201).json({ user: sanitize(fullUser), token });
  } catch (err) {
    res.status(500).json({ message: 'Gagal mendaftar', error: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email dan kata sandi wajib diisi' });
    }
    const cleanEmail = String(email).trim().toLowerCase();
    const user = await User.findOne({
      where: { email: cleanEmail },
      include: [{ model: PatientProfile, as: 'profile' }],
    });
    if (!user || !user.isActive) {
      return res.status(401).json({ message: 'Email atau kata sandi salah' });
    }
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ message: 'Email atau kata sandi salah' });

    const token = signToken(user);
    res.json({ user: sanitize(user), token });
  } catch (err) {
    res.status(500).json({ message: 'Gagal login', error: err.message });
  }
};

exports.me = async (req, res) => {
  try {
    const [user, puskesmas] = await Promise.all([
      User.findByPk(req.user.id, { include: [{ model: PatientProfile, as: 'profile' }] }),
      PuskesmasProfile.findOne(),
    ]);
    res.json({ user: sanitize(user), puskesmas });
  } catch (err) {
    res.status(500).json({ message: 'Gagal memuat sesi', error: err.message });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const {
      name,
      phone,
      address,
      birthDate,
      gender,
      bloodType,
      allergies,
      emergencyContactName,
      emergencyContactPhone,
    } = req.body;

    if (name !== undefined && String(name).trim()) req.user.name = String(name).trim();
    if (phone !== undefined) req.user.phone = phone;
    await req.user.save();

    if (req.user.role === 'pasien') {
      const [profile] = await PatientProfile.findOrCreate({ where: { userId: req.user.id } });
      Object.assign(profile, {
        address: address ?? profile.address,
        birthDate: birthDate || profile.birthDate,
        gender: gender || profile.gender,
        bloodType: bloodType ?? profile.bloodType,
        allergies: allergies ?? profile.allergies,
        emergencyContactName: emergencyContactName ?? profile.emergencyContactName,
        emergencyContactPhone: emergencyContactPhone ?? profile.emergencyContactPhone,
      });
      await profile.save();
    }

    const updated = await User.findByPk(req.user.id, { include: [{ model: PatientProfile, as: 'profile' }] });
    res.json({ message: 'Profil berhasil diperbarui', user: sanitize(updated) });
  } catch (err) {
    res.status(500).json({ message: 'Gagal memperbarui profil', error: err.message });
  }
};

exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Kata sandi lama dan baru wajib diisi' });
    }
    if (String(newPassword).length < 6) {
      return res.status(400).json({ message: 'Kata sandi baru minimal 6 karakter' });
    }
    const valid = await bcrypt.compare(currentPassword, req.user.password);
    if (!valid) {
      return res.status(400).json({ message: 'Kata sandi lama tidak sesuai' });
    }
    req.user.password = await bcrypt.hash(newPassword, 10);
    await req.user.save();
    res.json({ message: 'Kata sandi berhasil diubah' });
  } catch (err) {
    res.status(500).json({ message: 'Gagal mengubah kata sandi', error: err.message });
  }
};

exports.savePushToken = async (req, res) => {
  try {
    req.user.expoPushToken = req.body.expoPushToken;
    await req.user.save();
    res.json({ message: 'Push token disimpan' });
  } catch (err) {
    res.status(500).json({ message: 'Gagal menyimpan push token', error: err.message });
  }
};
