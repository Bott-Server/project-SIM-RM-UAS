-- =====================================================================
-- Database Schema & Seed Data: SIM-RM
-- Sistem Informasi Peminjaman dan Pengembalian Berkas Rekam Medis
-- Rumah Sakit STIKES Hang Tuah Surabaya - D4 Manajemen Informasi Kesehatan
-- Disusun oleh: Nauval Achmad Dimas Suyanto (2450015)
-- Mata Kuliah: Pemrograman Visual
-- Dosen Pengampu: Agustinus Setiono, S.Kom., M.M.
-- =====================================================================

CREATE DATABASE IF NOT EXISTS `simrm`
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `simrm`;

-- 1. Tabel Petugas / Pengguna
CREATE TABLE IF NOT EXISTS `users` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `username` VARCHAR(50) NOT NULL UNIQUE,
  `password_hash` VARCHAR(255) NOT NULL,
  `nama_lengkap` VARCHAR(100) NOT NULL,
  `jabatan` VARCHAR(80) NOT NULL DEFAULT 'Petugas Rekam Medis',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB;

-- 2. Tabel Unit Peminjam
CREATE TABLE IF NOT EXISTS `unit` (
  `kode_unit` VARCHAR(20) NOT NULL,
  `nama_unit` VARCHAR(100) NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`kode_unit`)
) ENGINE=InnoDB;

-- 3. Tabel Berkas Rekam Medis
CREATE TABLE IF NOT EXISTS `berkas` (
  `no_rm` VARCHAR(20) NOT NULL,
  `nama_pasien` VARCHAR(120) NOT NULL,
  `jenis_kelamin` ENUM('L', 'P') NOT NULL,
  `tgl_lahir` DATE NOT NULL,
  `lokasi_rak` VARCHAR(20) NOT NULL,
  `status` ENUM('Tersedia', 'Dipinjam') NOT NULL DEFAULT 'Tersedia',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`no_rm`)
) ENGINE=InnoDB;

-- 4. Tabel Transaksi Peminjaman & Pengembalian
CREATE TABLE IF NOT EXISTS `peminjaman` (
  `id_peminjaman` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `no_rm` VARCHAR(20) NOT NULL,
  `kode_unit` VARCHAR(20) NOT NULL,
  `tgl_pinjam` DATE NOT NULL,
  `tgl_kembali` DATE NULL DEFAULT NULL,
  `kondisi_kembali` ENUM('Baik', 'Rusak', 'Kurang Lengkap', 'Hilang') NULL DEFAULT NULL,
  `petugas` VARCHAR(80) NOT NULL,
  `status` ENUM('Dipinjam', 'Dikembalikan') NOT NULL DEFAULT 'Dipinjam',
  `catatan` VARCHAR(255) NULL DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_peminjaman`),
  INDEX `idx_peminjaman_rm` (`no_rm`),
  INDEX `idx_peminjaman_unit` (`kode_unit`),
  INDEX `idx_peminjaman_status` (`status`),
  CONSTRAINT `fk_peminjaman_berkas` FOREIGN KEY (`no_rm`)
    REFERENCES `berkas` (`no_rm`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `fk_peminjaman_unit` FOREIGN KEY (`kode_unit`)
    REFERENCES `unit` (`kode_unit`) ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

-- Seed Users (demo password plaintext placeholder untuk referensi lokal; gunakan bcrypt di produksi)
INSERT INTO `users` (`username`, `password_hash`, `nama_lengkap`, `jabatan`) VALUES
('admin', 'admin123', 'Administrator SIM-RM', 'Administrator Rekam Medis');

-- Seed Unit Peminjam (11 Unit sesuai aplikasi)
INSERT INTO `unit` (`kode_unit`, `nama_unit`) VALUES
('SARAF001', 'Poli Saraf'),
('JANTUNG001', 'Poli Jantung'),
('GIGI001', 'Poli Gigi'),
('VK001', 'Ruang Bersalin'),
('FAR001', 'Farmasi'),
('RAD001', 'Radiologi'),
('LAB001', 'Laboratorium'),
('OK001', 'Instalasi Bedah Sentral'),
('IGD001', 'Instalasi Gawat Darurat'),
('RI001', 'Rawat Inap'),
('RJ001', 'Rawat Jalan');

-- Seed Data Berkas (7 Berkas sesuai aplikasi)
INSERT INTO `berkas` (`no_rm`, `nama_pasien`, `jenis_kelamin`, `tgl_lahir`, `lokasi_rak`, `status`) VALUES
('000007', 'Sari', 'P', '1990-01-18', 'A-07', 'Tersedia'),
('000006', 'Niken', 'P', '2005-07-14', 'A-06', 'Tersedia'),
('000005', 'Athalla', 'L', '1990-01-12', 'A-05', 'Dipinjam'),
('000004', 'Rizki', 'L', '1990-01-19', 'A-04', 'Tersedia'),
('000003', 'Farell', 'L', '2005-07-27', 'A-03', 'Tersedia'),
('000002', 'Nopal', 'L', '1990-01-17', 'A-01', 'Tersedia'),
('000001', 'Dika', 'L', '2006-09-26', 'A-01', 'Tersedia');

-- Seed Riwayat Transaksi Peminjaman & Pengembalian
INSERT INTO `peminjaman` (`no_rm`, `kode_unit`, `tgl_pinjam`, `tgl_kembali`, `kondisi_kembali`, `petugas`, `status`, `catatan`) VALUES
('000005', 'RAD001', '2026-11-18', NULL, NULL, 'Nauval', 'Dipinjam', 'Pemeriksaan lanjutan radiologi'),
('000004', 'RJ001', '2026-11-12', '2026-11-13', 'Rusak', 'Nauval', 'Dikembalikan', 'Map sedikit sobek pada tepi kanan'),
('000003', 'RAD001', '2026-11-12', '2026-11-12', 'Baik', 'Nauval', 'Dikembalikan', NULL),
('000001', 'RI001', '2026-11-12', '2026-11-12', 'Baik', 'Nauval', 'Dikembalikan', NULL),
('000002', 'LAB001', '2026-11-12', '2026-11-12', 'Baik', 'Nauval', 'Dikembalikan', NULL);
