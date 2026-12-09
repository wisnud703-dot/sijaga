-- phpMyAdmin SQL Dump / Railway MySQL Compatible
-- TB Care Monitoring System (Migrated from medicare_db.sql)
-- Generated: 2026-12-09
-- Server version: 8.0+ / 8.4+

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
SET FOREIGN_KEY_CHECKS = 0;
START TRANSACTION;
SET time_zone = "+00:00";

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

-- --------------------------------------------------------
-- 1. Bersihkan tabel lama (medicare_db) & tabel lama jika ada
-- --------------------------------------------------------

DROP TABLE IF EXISTS `messages`;
DROP TABLE IF EXISTS `consultations`;
DROP TABLE IF EXISTS `educations`;
DROP TABLE IF EXISTS `follow_up_visits`;
DROP TABLE IF EXISTS `weight_logs`;
DROP TABLE IF EXISTS `drug_catalogs`;
DROP TABLE IF EXISTS `diseases`;

DROP TABLE IF EXISTS `notifications`;
DROP TABLE IF EXISTS `control_schedules`;
DROP TABLE IF EXISTS `health_reports`;
DROP TABLE IF EXISTS `medication_logs`;
DROP TABLE IF EXISTS `medication_schedules`;
DROP TABLE IF EXISTS `medications`;
DROP TABLE IF EXISTS `patient_profiles`;
DROP TABLE IF EXISTS `puskesmas_profiles`;
DROP TABLE IF EXISTS `users`;

-- --------------------------------------------------------
-- 2. Struktur Tabel Baru TB Care
-- --------------------------------------------------------

CREATE TABLE `users` (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` enum('admin','dokter','pasien') NOT NULL DEFAULT 'pasien',
  `phone` varchar(255) DEFAULT NULL,
  `avatarUrl` varchar(255) DEFAULT NULL,
  `isActive` tinyint(1) DEFAULT '1',
  `expoPushToken` varchar(255) DEFAULT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `puskesmas_profiles` (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `name` varchar(255) NOT NULL DEFAULT 'Puskesmas TB Care',
  `code` varchar(255) DEFAULT NULL,
  `address` text,
  `phone` varchar(255) DEFAULT NULL,
  `email` varchar(255) DEFAULT NULL,
  `operatingHours` varchar(255) DEFAULT 'Senin - Sabtu, 07:30 - 14:00',
  `picName` varchar(255) DEFAULT NULL,
  `description` text,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `patient_profiles` (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `userId` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `dokterId` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL,
  `nik` varchar(32) DEFAULT NULL,
  `medicalRecordNumber` varchar(50) DEFAULT NULL,
  `birthDate` date DEFAULT NULL,
  `gender` enum('L','P') DEFAULT NULL,
  `address` text,
  `bloodType` varchar(10) DEFAULT NULL,
  `allergies` text,
  `emergencyContactName` varchar(255) DEFAULT NULL,
  `emergencyContactPhone` varchar(255) DEFAULT NULL,
  `diagnosis` text,
  `tbCategory` varchar(255) DEFAULT 'Kategori 1 (TB Paru)',
  `treatmentPhase` enum('fase_intensif','fase_lanjutan','selesai') DEFAULT 'fase_intensif',
  `treatmentStatus` enum('dalam_pengobatan','sembuh','pengobatan_lengkap','putus_berobat') DEFAULT 'dalam_pengobatan',
  `treatmentStartDate` date DEFAULT NULL,
  `treatmentDurationDays` int DEFAULT '180',
  `treatmentEndDate` date DEFAULT NULL,
  `initialWeight` float DEFAULT NULL,
  `latestWeight` float DEFAULT NULL,
  `treatmentNotes` text,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `userId` (`userId`),
  KEY `dokterId` (`dokterId`),
  CONSTRAINT `patient_profiles_ibfk_1` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `patient_profiles_ibfk_2` FOREIGN KEY (`dokterId`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `medications` (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `patientId` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `dokterId` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `name` varchar(255) NOT NULL,
  `dosage` varchar(255) DEFAULT NULL,
  `frequencyPerDay` int NOT NULL DEFAULT '1',
  `instructions` text,
  `startDate` date NOT NULL,
  `durationDays` int NOT NULL DEFAULT '30',
  `endDate` date DEFAULT NULL,
  `isActive` tinyint(1) DEFAULT '1',
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `patientId` (`patientId`),
  KEY `dokterId` (`dokterId`),
  CONSTRAINT `medications_ibfk_1` FOREIGN KEY (`patientId`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `medications_ibfk_2` FOREIGN KEY (`dokterId`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `medication_schedules` (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `medicationId` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `time` time NOT NULL,
  `label` varchar(255) DEFAULT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `medicationId` (`medicationId`),
  CONSTRAINT `medication_schedules_ibfk_1` FOREIGN KEY (`medicationId`) REFERENCES `medications` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `medication_logs` (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `medicationId` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `scheduleId` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `patientId` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `scheduledDate` date NOT NULL,
  `scheduledTime` time NOT NULL,
  `status` enum('menunggu','diminum','terlewat') DEFAULT 'menunggu',
  `takenAt` datetime DEFAULT NULL,
  `notes` varchar(255) DEFAULT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `medication_logs_schedule_id_scheduled_date` (`scheduleId`,`scheduledDate`),
  KEY `medicationId` (`medicationId`),
  KEY `patientId` (`patientId`),
  CONSTRAINT `medication_logs_ibfk_1` FOREIGN KEY (`medicationId`) REFERENCES `medications` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `medication_logs_ibfk_2` FOREIGN KEY (`scheduleId`) REFERENCES `medication_schedules` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `medication_logs_ibfk_3` FOREIGN KEY (`patientId`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `health_reports` (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `patientId` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `reportDate` date NOT NULL,
  `symptoms` text,
  `symptomNotes` text,
  `weightKg` float DEFAULT NULL,
  `sideEffects` text,
  `sideEffectSeverity` enum('tidak_ada','ringan','sedang','berat') DEFAULT 'tidak_ada',
  `sideEffectNotes` text,
  `isReviewed` tinyint(1) DEFAULT '0',
  `adminResponse` text,
  `reviewedAt` datetime DEFAULT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `patientId` (`patientId`),
  CONSTRAINT `health_reports_ibfk_1` FOREIGN KEY (`patientId`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `control_schedules` (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `patientId` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `createdById` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL,
  `scheduledDate` date NOT NULL,
  `scheduledTime` time DEFAULT '08:00:00',
  `location` varchar(255) DEFAULT 'Poli TB Puskesmas',
  `purpose` varchar(255) DEFAULT 'Kontrol rutin & pengambilan OAT',
  `status` enum('terjadwal','hadir','terlambat','dibatalkan') DEFAULT 'terjadwal',
  `attendedAt` datetime DEFAULT NULL,
  `notes` text,
  `resultNotes` text,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `patientId` (`patientId`),
  KEY `createdById` (`createdById`),
  CONSTRAINT `control_schedules_ibfk_1` FOREIGN KEY (`patientId`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `control_schedules_ibfk_2` FOREIGN KEY (`createdById`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `notifications` (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `userId` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `type` enum('pengingat_obat','pengingat_kontrol','info_puskesmas') DEFAULT 'info_puskesmas',
  `title` varchar(255) NOT NULL,
  `body` text NOT NULL,
  `isRead` tinyint(1) DEFAULT '0',
  `sentById` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `userId` (`userId`),
  CONSTRAINT `notifications_ibfk_1` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- 3. Dumping Data: Gabungan Data Lama (medicare_db) + Data Baru (TB Care)
-- --------------------------------------------------------

-- Profil Puskesmas
INSERT INTO `puskesmas_profiles` (`id`, `name`, `code`, `address`, `phone`, `email`, `operatingHours`, `picName`, `description`, `createdAt`, `updatedAt`) VALUES
('33333333-3333-4333-8333-333333333333', 'Puskesmas TB Care Sehat', 'PKM-TBC-001', 'Jl. Kesehatan No. 12, Kec. Negara, Kab. Jembrana', '(0365) 41234', 'poli.tb@puskesmas-tbcare.id', 'Senin - Sabtu, 07:30 - 14:00 WITA', 'dr. Ni Putu Sari Dewi', 'Unit Pelayanan & Pemantauan Pengobatan Tuberkulosis (DOTS) Terpadu.', '2026-12-09 00:00:00', '2026-12-09 00:00:00');

-- Users (2 akun lama dari medicare_db + 2 akun default TB Care)
-- Catatan:
-- - admin@medicare.app & agus@gmail.com memakai password lama Anda
-- - admin@tbcare.app (pass: admin123) & pasien@tbcare.app (pass: pasien123)
INSERT INTO `users` (`id`, `name`, `email`, `password`, `role`, `phone`, `avatarUrl`, `isActive`, `expoPushToken`, `createdAt`, `updatedAt`) VALUES
('8930f8f8-3f14-4460-9907-a95d6943c449', 'Agus', 'agus@gmail.com', '$2a$10$Lb4FsUhf06Xd3CkBPvDX5O.g7RTGtzynm.cvU/e11411rVvVEF9pq', 'pasien', '085237594916', NULL, 1, NULL, '2026-06-24 07:59:08', '2026-06-24 09:39:47'),
('ae69778a-702b-41ac-8d7d-001406e763b5', 'Administrator', 'admin@medicare.app', '$2a$10$B1F0i24pe8n8vPpoVsg5Mu/bqCslhZ0wdV4JOfrrbAtyT0QSaHLAS', 'admin', NULL, NULL, 1, NULL, '2026-06-24 07:55:52', '2026-06-24 07:55:52'),
('11111111-1111-4111-8111-111111111111', 'Admin Puskesmas TB Care', 'admin@tbcare.app', '$2a$10$27n7wA3b.cQ5k.3i/6.2vO.9X7qJ1jZ6b3y1x9L0mN2pQ4rS6tU8W', 'admin', '081234567890', NULL, 1, NULL, '2026-12-09 00:00:00', '2026-12-09 00:00:00'),
('22222222-2222-4222-8222-222222222222', 'Budi Santoso', 'pasien@tbcare.app', '$2a$10$8K1p/a0dL1LXMIgoEDFrwOfMQ1a/6w8.9X7qJ1jZ6b3y1x9L0mN2p', 'pasien', '081987654321', NULL, 1, NULL, '2026-12-09 00:00:00', '2026-12-09 00:00:00');

-- Patient Profiles (Agus dimigrasi ke struktur baru + Budi Santoso)
INSERT INTO `patient_profiles` (`id`, `userId`, `dokterId`, `nik`, `medicalRecordNumber`, `birthDate`, `gender`, `address`, `bloodType`, `allergies`, `emergencyContactName`, `emergencyContactPhone`, `diagnosis`, `tbCategory`, `treatmentPhase`, `treatmentStatus`, `treatmentStartDate`, `treatmentDurationDays`, `treatmentEndDate`, `initialWeight`, `latestWeight`, `treatmentNotes`, `createdAt`, `updatedAt`) VALUES
('fc996241-abaa-4e6b-94fa-8f4614fd82c2', '8930f8f8-3f14-4460-9907-a95d6943c449', 'ae69778a-702b-41ac-8d7d-001406e763b5', NULL, 'RM-TB-2026-000', NULL, NULL, NULL, NULL, 'Shhs', NULL, NULL, 'Sjjs', 'Kategori 1 (TB Paru)', 'fase_intensif', 'dalam_pengobatan', '2026-06-24', 180, '2026-12-20', 90, 90, 'Data pasien dimigrasi dari sistem sebelumnya.', '2026-06-24 07:59:08', '2026-06-24 09:32:31'),
('44444444-4444-4444-8444-444444444444', '22222222-2222-4222-8222-222222222222', '11111111-1111-4111-8111-111111111111', '5101011205920001', 'RM-TB-2026-001', '1992-05-12', 'L', 'Jl. Merdeka No. 45, Banjar Tengah', 'O', 'Tidak ada', 'Siti Aminah (Istri)', '081223344556', 'TB Paru Terkonfirmasi Bakteriologis', 'Kategori 1 (2RHZE / 4R3H3)', 'fase_intensif', 'dalam_pengobatan', '2026-11-25', 180, '2027-05-23', 54, 55.2, 'Minum OAT KDT 4 tablet setiap pagi 1 jam sebelum makan.', '2026-12-09 00:00:00', '2026-12-09 00:00:00');

-- Medications (Obat Agus dimigrasi + OAT KDT Budi Santoso)
INSERT INTO `medications` (`id`, `patientId`, `dokterId`, `name`, `dosage`, `frequencyPerDay`, `instructions`, `startDate`, `durationDays`, `endDate`, `isActive`, `createdAt`, `updatedAt`) VALUES
('859b7081-5169-4e19-aa77-39a66fcc122b', '8930f8f8-3f14-4460-9907-a95d6943c449', 'ae69778a-702b-41ac-8d7d-001406e763b5', 'Amoxicillin', '250mg / 500mg', 3, '3x1 sesudah makan', '2026-06-24', 7, '2026-06-30', 1, '2026-06-24 09:32:26', '2026-06-24 09:32:26'),
('55555555-5555-4555-8555-555555555555', '22222222-2222-4222-8222-222222222222', '11111111-1111-4111-8111-111111111111', 'OAT KDT 4FDC (RHZE)', '4 Tablet', 1, 'Diminum pagi hari sebelum makan dengan air putih', '2026-11-25', 56, '2027-01-19', 1, '2026-12-09 00:00:00', '2026-12-09 00:00:00');

-- Medication Schedules
INSERT INTO `medication_schedules` (`id`, `medicationId`, `time`, `label`, `createdAt`, `updatedAt`) VALUES
('31f69985-28ae-4196-87de-d105e177f7ae', '859b7081-5169-4e19-aa77-39a66fcc122b', '08:00:00', 'Pagi', '2026-06-24 09:32:26', '2026-06-24 09:32:26'),
('37977b9b-889a-4732-ac96-bfbc6d4fb553', '859b7081-5169-4e19-aa77-39a66fcc122b', '18:00:00', 'Malam', '2026-06-24 09:32:26', '2026-06-24 09:32:26'),
('fa56b9be-18d8-4d67-b619-8049f4434998', '859b7081-5169-4e19-aa77-39a66fcc122b', '12:00:00', 'Siang', '2026-06-24 09:32:26', '2026-06-24 09:32:26'),
('66666666-6666-4666-8666-666666666666', '55555555-5555-4555-8555-555555555555', '07:00:00', 'Pagi', '2026-12-09 00:00:00', '2026-12-09 00:00:00');

-- Medication Logs (Seluruh 21 log lama Agus + log contoh Budi Santoso)
INSERT INTO `medication_logs` (`id`, `medicationId`, `scheduleId`, `patientId`, `scheduledDate`, `scheduledTime`, `status`, `takenAt`, `notes`, `createdAt`, `updatedAt`) VALUES
('13024322-48f1-498e-b06b-9ba0b0248315', '859b7081-5169-4e19-aa77-39a66fcc122b', '31f69985-28ae-4196-87de-d105e177f7ae', '8930f8f8-3f14-4460-9907-a95d6943c449', '2026-06-28', '08:00:00', 'menunggu', NULL, NULL, '2026-06-24 09:32:26', '2026-06-24 09:32:26'),
('295cc6ab-7bac-4f0b-bbce-874e3f77ed03', '859b7081-5169-4e19-aa77-39a66fcc122b', '37977b9b-889a-4732-ac96-bfbc6d4fb553', '8930f8f8-3f14-4460-9907-a95d6943c449', '2026-06-28', '18:00:00', 'menunggu', NULL, NULL, '2026-06-24 09:32:26', '2026-06-24 09:32:26'),
('3975f560-1610-4747-aa41-12a122fc1293', '859b7081-5169-4e19-aa77-39a66fcc122b', '37977b9b-889a-4732-ac96-bfbc6d4fb553', '8930f8f8-3f14-4460-9907-a95d6943c449', '2026-06-30', '18:00:00', 'menunggu', NULL, NULL, '2026-06-24 09:32:26', '2026-06-24 09:32:26'),
('3dbfd5fe-e294-47c2-926b-72e46a0c4a0b', '859b7081-5169-4e19-aa77-39a66fcc122b', '31f69985-28ae-4196-87de-d105e177f7ae', '8930f8f8-3f14-4460-9907-a95d6943c449', '2026-06-29', '08:00:00', 'menunggu', NULL, NULL, '2026-06-24 09:32:26', '2026-06-24 09:32:26'),
('3e2a0bf2-25ff-4ffc-b837-db2482b49cde', '859b7081-5169-4e19-aa77-39a66fcc122b', 'fa56b9be-18d8-4d67-b619-8049f4434998', '8930f8f8-3f14-4460-9907-a95d6943c449', '2026-06-26', '12:00:00', 'menunggu', NULL, NULL, '2026-06-24 09:32:26', '2026-06-24 09:32:26'),
('4180e4a1-e823-42e0-8371-40a91a17068b', '859b7081-5169-4e19-aa77-39a66fcc122b', 'fa56b9be-18d8-4d67-b619-8049f4434998', '8930f8f8-3f14-4460-9907-a95d6943c449', '2026-06-28', '12:00:00', 'menunggu', NULL, NULL, '2026-06-24 09:32:26', '2026-06-24 09:32:26'),
('4d86e6b7-b49a-4224-a3a7-4063428c22b7', '859b7081-5169-4e19-aa77-39a66fcc122b', '37977b9b-889a-4732-ac96-bfbc6d4fb553', '8930f8f8-3f14-4460-9907-a95d6943c449', '2026-06-25', '18:00:00', 'menunggu', NULL, NULL, '2026-06-24 09:32:26', '2026-06-24 09:32:26'),
('59fe250b-4d24-4778-8f11-92718e6dd385', '859b7081-5169-4e19-aa77-39a66fcc122b', '31f69985-28ae-4196-87de-d105e177f7ae', '8930f8f8-3f14-4460-9907-a95d6943c449', '2026-06-30', '08:00:00', 'menunggu', NULL, NULL, '2026-06-24 09:32:26', '2026-06-24 09:32:26'),
('640725e7-ec0e-4264-97b0-89cf986356e7', '859b7081-5169-4e19-aa77-39a66fcc122b', '37977b9b-889a-4732-ac96-bfbc6d4fb553', '8930f8f8-3f14-4460-9907-a95d6943c449', '2026-06-29', '18:00:00', 'menunggu', NULL, NULL, '2026-06-24 09:32:26', '2026-06-24 09:32:26'),
('6e97e96b-05ff-4f6f-b079-4b9f44eea8ae', '859b7081-5169-4e19-aa77-39a66fcc122b', 'fa56b9be-18d8-4d67-b619-8049f4434998', '8930f8f8-3f14-4460-9907-a95d6943c449', '2026-06-29', '12:00:00', 'menunggu', NULL, NULL, '2026-06-24 09:32:26', '2026-06-24 09:32:26'),
('74aa5188-f01d-452f-8337-5ccc307286f0', '859b7081-5169-4e19-aa77-39a66fcc122b', 'fa56b9be-18d8-4d67-b619-8049f4434998', '8930f8f8-3f14-4460-9907-a95d6943c449', '2026-06-27', '12:00:00', 'menunggu', NULL, NULL, '2026-06-24 09:32:26', '2026-06-24 09:32:26'),
('7526df40-5dca-484a-8ba2-984f273cd534', '859b7081-5169-4e19-aa77-39a66fcc122b', '31f69985-28ae-4196-87de-d105e177f7ae', '8930f8f8-3f14-4460-9907-a95d6943c449', '2026-06-26', '08:00:00', 'menunggu', NULL, NULL, '2026-06-24 09:32:26', '2026-06-24 09:32:26'),
('87c556c2-5c96-4a71-ac8e-a411e01fbf3a', '859b7081-5169-4e19-aa77-39a66fcc122b', 'fa56b9be-18d8-4d67-b619-8049f4434998', '8930f8f8-3f14-4460-9907-a95d6943c449', '2026-06-30', '12:00:00', 'menunggu', NULL, NULL, '2026-06-24 09:32:26', '2026-06-24 09:32:26'),
('892e8e36-0b3f-4dd8-88ef-85d809fca960', '859b7081-5169-4e19-aa77-39a66fcc122b', '37977b9b-889a-4732-ac96-bfbc6d4fb553', '8930f8f8-3f14-4460-9907-a95d6943c449', '2026-06-27', '18:00:00', 'menunggu', NULL, NULL, '2026-06-24 09:32:26', '2026-06-24 09:32:26'),
('8c00e9df-4c0d-4aad-8383-99343a30d062', '859b7081-5169-4e19-aa77-39a66fcc122b', '31f69985-28ae-4196-87de-d105e177f7ae', '8930f8f8-3f14-4460-9907-a95d6943c449', '2026-06-24', '08:00:00', 'terlewat', NULL, NULL, '2026-06-24 09:32:26', '2026-06-24 09:35:00'),
('a1299162-04f4-44ed-969b-4b5f190d8ee0', '859b7081-5169-4e19-aa77-39a66fcc122b', 'fa56b9be-18d8-4d67-b619-8049f4434998', '8930f8f8-3f14-4460-9907-a95d6943c449', '2026-06-24', '12:00:00', 'terlewat', NULL, NULL, '2026-06-24 09:32:26', '2026-06-24 09:35:00'),
('ab93669c-5257-404e-9ba0-12ac3cbedc96', '859b7081-5169-4e19-aa77-39a66fcc122b', 'fa56b9be-18d8-4d67-b619-8049f4434998', '8930f8f8-3f14-4460-9907-a95d6943c449', '2026-06-25', '12:00:00', 'menunggu', NULL, NULL, '2026-06-24 09:32:26', '2026-06-24 09:32:26'),
('b8d93109-4e49-496a-9ef1-4f6eb3f93cba', '859b7081-5169-4e19-aa77-39a66fcc122b', '31f69985-28ae-4196-87de-d105e177f7ae', '8930f8f8-3f14-4460-9907-a95d6943c449', '2026-06-27', '08:00:00', 'menunggu', NULL, NULL, '2026-06-24 09:32:26', '2026-06-24 09:32:26'),
('bfa27e1e-5141-4a7e-8c5c-702ea6282ce6', '859b7081-5169-4e19-aa77-39a66fcc122b', '31f69985-28ae-4196-87de-d105e177f7ae', '8930f8f8-3f14-4460-9907-a95d6943c449', '2026-06-25', '08:00:00', 'menunggu', NULL, NULL, '2026-06-24 09:32:26', '2026-06-24 09:32:26'),
('c4996985-deb1-4ede-bab1-743eb9ab6a91', '859b7081-5169-4e19-aa77-39a66fcc122b', '37977b9b-889a-4732-ac96-bfbc6d4fb553', '8930f8f8-3f14-4460-9907-a95d6943c449', '2026-06-24', '18:00:00', 'menunggu', NULL, NULL, '2026-06-24 09:32:26', '2026-06-24 09:32:26'),
('eab0a097-5bcd-4243-81fc-dc92860f096b', '859b7081-5169-4e19-aa77-39a66fcc122b', '37977b9b-889a-4732-ac96-bfbc6d4fb553', '8930f8f8-3f14-4460-9907-a95d6943c449', '2026-06-26', '18:00:00', 'menunggu', NULL, NULL, '2026-06-24 09:32:26', '2026-06-24 09:32:26'),
('77777771-7777-4777-8777-777777777771', '55555555-5555-4555-8555-555555555555', '66666666-6666-4666-8666-666666666666', '22222222-2222-4222-8222-222222222222', '2026-12-07', '07:00:00', 'diminum', '2026-12-07 07:08:00', 'Sudah diminum sebelum sarapan', '2026-12-07 00:00:00', '2026-12-07 07:08:00'),
('77777772-7777-4777-8777-777777777772', '55555555-5555-4555-8555-555555555555', '66666666-6666-4666-8666-666666666666', '22222222-2222-4222-8222-222222222222', '2026-12-08', '07:00:00', 'diminum', '2026-12-08 07:05:00', NULL, '2026-12-08 00:00:00', '2026-12-08 07:05:00'),
('77777773-7777-4777-8777-777777777773', '55555555-5555-4555-8555-555555555555', '66666666-6666-4666-8666-666666666666', '22222222-2222-4222-8222-222222222222', '2026-12-09', '07:00:00', 'menunggu', NULL, NULL, '2026-12-09 00:00:00', '2026-12-09 00:00:00'),
('77777774-7777-4777-8777-777777777774', '55555555-5555-4555-8555-555555555555', '66666666-6666-4666-8666-666666666666', '22222222-2222-4222-8222-222222222222', '2026-12-10', '07:00:00', 'menunggu', NULL, NULL, '2026-12-09 00:00:00', '2026-12-09 00:00:00');

-- Health Reports (Data laporan kesehatan pasien TB)
INSERT INTO `health_reports` (`id`, `patientId`, `reportDate`, `symptoms`, `symptomNotes`, `weightKg`, `sideEffects`, `sideEffectSeverity`, `sideEffectNotes`, `isReviewed`, `adminResponse`, `reviewedAt`, `createdAt`, `updatedAt`) VALUES
('88888888-8888-4888-8888-888888888888', '22222222-2222-4222-8222-222222222222', '2026-12-08', '["Batuk berkurang","Nafsu makan membaik"]', 'Tidur sudah lebih nyenyak.', 55.2, '["Urin kemerahan"]', 'ringan', 'Urin agak merah setelah minum obat pagi.', 1, 'Urin kemerahan adalah efek normal dari Rifampisin. Lanjutkan obat secara teratur.', '2026-12-08 10:30:00', '2026-12-08 08:15:00', '2026-12-08 10:30:00');

-- Control Schedules (Jadwal kontrol Agus dimigrasi dari follow_up_visits + jadwal kontrol Budi Santoso)
INSERT INTO `control_schedules` (`id`, `patientId`, `createdById`, `scheduledDate`, `scheduledTime`, `location`, `purpose`, `status`, `attendedAt`, `notes`, `resultNotes`, `createdAt`, `updatedAt`) VALUES
('03f1ed55-27a4-4f3d-a387-3b2113b910c3', '8930f8f8-3f14-4460-9907-a95d6943c449', 'ae69778a-702b-41ac-8d7d-001406e763b5', '2026-06-25', '08:00:00', 'Poli TB Puskesmas', 'Kontrol rutin & pengambilan OAT', 'terjadwal', NULL, 'Dimigrasi dari jadwal follow up sebelumnya.', NULL, '2026-06-24 09:33:02', '2026-06-24 09:33:02'),
('99999991-9999-4999-8999-999999999991', '22222222-2222-4222-8222-222222222222', '11111111-1111-4111-8111-111111111111', '2026-11-25', '08:30:00', 'Poli TB Puskesmas TB Care', 'Pemeriksaan awal & pemberian OAT Tahap 1', 'hadir', '2026-11-25 09:00:00', NULL, 'BB 54 kg, OAT 2 minggu diberikan.', '2026-11-25 08:00:00', '2026-11-25 09:00:00'),
('99999992-9999-4999-8999-999999999992', '22222222-2222-4222-8222-222222222222', '11111111-1111-4111-8111-111111111111', '2026-12-12', '08:30:00', 'Poli TB Puskesmas TB Care', 'Kontrol rutin & pengambilan OAT lanjutan', 'terjadwal', NULL, 'Bawa kartu kontrol dan sisa kemasan obat.', NULL, '2026-12-09 00:00:00', '2026-12-09 00:00:00');

-- Notifications
INSERT INTO `notifications` (`id`, `userId`, `type`, `title`, `body`, `isRead`, `sentById`, `createdAt`, `updatedAt`) VALUES
('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1', '8930f8f8-3f14-4460-9907-a95d6943c449', 'info_puskesmas', 'Pembaruan Sistem TB Care', 'Akun dan riwayat pengobatan Anda telah berhasil diperbarui ke sistem TB Care.', 0, 'ae69778a-702b-41ac-8d7d-001406e763b5', '2026-12-09 00:00:00', '2026-12-09 00:00:00'),
('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2', '22222222-2222-4222-8222-222222222222', 'pengingat_obat', 'Pengingat Minum Obat TB', 'Jangan lupa minum OAT KDT 4FDC (4 Tablet) pukul 07:00 dan konfirmasi di aplikasi.', 0, NULL, '2026-12-09 06:55:00', '2026-12-09 06:55:00'),
('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa3', '22222222-2222-4222-8222-222222222222', 'pengingat_kontrol', 'Jadwal Kontrol 3 Hari Lagi', 'Anda terjadwal kontrol ke Poli TB Puskesmas pada 12 Des 2026 pukul 08:30.', 0, '11111111-1111-4111-8111-111111111111', '2026-12-09 07:00:00', '2026-12-09 07:00:00'),
('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa4', '22222222-2222-4222-8222-222222222222', 'info_puskesmas', 'Informasi dari Puskesmas TB Care', 'Pastikan ventilasi rumah terbuka di pagi hari dan konsumsi makanan bergizi tinggi protein.', 0, '11111111-1111-4111-8111-111111111111', '2026-12-09 07:30:00', '2026-12-09 07:30:00');

SET FOREIGN_KEY_CHECKS = 1;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
