-- =========================================================================
-- DATABASE SCHEMA: SISTEM BOOKING & MANAJEMEN HOTEL (MySQL / MariaDB)
-- Sesuai ERD Relational Schema v2.0 (15 Tabel)
-- =========================================================================

CREATE DATABASE IF NOT EXISTS `db_booking_hotel`
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_unicode_ci;

USE `db_booking_hotel`;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS `commissions`;
DROP TABLE IF EXISTS `reviews`;
DROP TABLE IF EXISTS `complaints`;
DROP TABLE IF EXISTS `cancellations`;
DROP TABLE IF EXISTS `payments`;
DROP TABLE IF EXISTS `bookings`;
DROP TABLE IF EXISTS `room_inventory`;
DROP TABLE IF EXISTS `hotel_facilities`;
DROP TABLE IF EXISTS `rooms`;
DROP TABLE IF EXISTS `hotel_photos`;
DROP TABLE IF EXISTS `hotels`;
DROP TABLE IF EXISTS `vouchers`;
DROP TABLE IF EXISTS `partners`;
DROP TABLE IF EXISTS `customers`;
DROP TABLE IF EXISTS `users`;
DROP TABLE IF EXISTS `facilities`;
DROP TABLE IF EXISTS `roles`;
SET FOREIGN_KEY_CHECKS = 1;

-- -------------------------------------------------------------------------
-- GELOMBANG 1: TABEL INDUK (MASTER)
-- -------------------------------------------------------------------------

CREATE TABLE `roles` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `role_name` ENUM('Customer', 'Partner', 'Admin', 'Super_Admin', 'Customer_Support') NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_roles_role_name` (`role_name`)
) ENGINE=InnoDB;

CREATE TABLE `facilities` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(100) NOT NULL,
  `type` VARCHAR(50) NOT NULL COMMENT 'Contoh: Umum, Kamar, Olahraga, Bisnis',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB;

-- -------------------------------------------------------------------------
-- GELOMBANG 2: AUTENTIKASI PENGGUNA
-- -------------------------------------------------------------------------

CREATE TABLE `users` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `email` VARCHAR(150) NOT NULL,
  `password` VARCHAR(255) NOT NULL COMMENT 'Simpan hash password_hash() PHP',
  `phone` VARCHAR(20) DEFAULT NULL,
  `role_id` INT UNSIGNED NOT NULL,
  `status` ENUM('active', 'inactive', 'suspended') NOT NULL DEFAULT 'active',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_users_email` (`email`),
  KEY `idx_users_role_id` (`role_id`),
  CONSTRAINT `fk_users_role` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

-- -------------------------------------------------------------------------
-- GELOMBANG 3: PROFIL PENGGUNA & VOUCHER
-- -------------------------------------------------------------------------

CREATE TABLE `customers` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NOT NULL,
  `full_name` VARCHAR(150) NOT NULL,
  `point_balance` INT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_customers_user_id` (`user_id`),
  CONSTRAINT `fk_customers_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
    ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE `partners` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NOT NULL,
  `company_name` VARCHAR(150) NOT NULL,
  `verify_status` ENUM('pending', 'verified', 'rejected') NOT NULL DEFAULT 'pending',
  `verified_by_admin_id` INT UNSIGNED DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_partners_user_id` (`user_id`),
  KEY `idx_partners_verified_by` (`verified_by_admin_id`),
  CONSTRAINT `fk_partners_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT `fk_partners_verified_by_admin` FOREIGN KEY (`verified_by_admin_id`) REFERENCES `users` (`id`)
    ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE `vouchers` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `code` VARCHAR(50) NOT NULL,
  `discount` DECIMAL(12, 2) NOT NULL COMMENT 'Nominal potongan atau persentase sesuai logika aplikasi',
  `min_booking` DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
  `start_date` DATE NOT NULL,
  `end_date` DATE NOT NULL,
  `created_by_id` INT UNSIGNED NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_vouchers_code` (`code`),
  KEY `idx_vouchers_created_by` (`created_by_id`),
  CONSTRAINT `fk_vouchers_created_by` FOREIGN KEY (`created_by_id`) REFERENCES `users` (`id`)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

-- -------------------------------------------------------------------------
-- GELOMBANG 4: PROPERTI HOTEL
-- -------------------------------------------------------------------------

CREATE TABLE `hotels` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `partner_id` INT UNSIGNED NOT NULL,
  `name` VARCHAR(150) NOT NULL,
  `description` TEXT DEFAULT NULL,
  `address` TEXT NOT NULL,
  `city` VARCHAR(100) NOT NULL,
  `status` ENUM('pending', 'active', 'inactive', 'rejected') NOT NULL DEFAULT 'pending',
  `verified_by_admin_id` INT UNSIGNED DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_hotels_partner_id` (`partner_id`),
  KEY `idx_hotels_city` (`city`),
  KEY `idx_hotels_verified_by` (`verified_by_admin_id`),
  CONSTRAINT `fk_hotels_partner` FOREIGN KEY (`partner_id`) REFERENCES `partners` (`id`)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT `fk_hotels_verified_by_admin` FOREIGN KEY (`verified_by_admin_id`) REFERENCES `users` (`id`)
    ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB;

-- -------------------------------------------------------------------------
-- GELOMBANG 5: DETAIL HOTEL & KAMAR
-- -------------------------------------------------------------------------

CREATE TABLE `hotel_photos` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `hotel_id` INT UNSIGNED NOT NULL,
  `photo_url` VARCHAR(255) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_hotel_photos_hotel_id` (`hotel_id`),
  CONSTRAINT `fk_hotel_photos_hotel` FOREIGN KEY (`hotel_id`) REFERENCES `hotels` (`id`)
    ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE `rooms` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `hotel_id` INT UNSIGNED NOT NULL,
  `room_name` VARCHAR(100) NOT NULL,
  `room_type` VARCHAR(50) NOT NULL COMMENT 'Contoh: Standard, Deluxe, Suite',
  `base_price` DECIMAL(12, 2) NOT NULL,
  `capacity` TINYINT UNSIGNED NOT NULL DEFAULT 2,
  PRIMARY KEY (`id`),
  KEY `idx_rooms_hotel_id` (`hotel_id`),
  CONSTRAINT `fk_rooms_hotel` FOREIGN KEY (`hotel_id`) REFERENCES `hotels` (`id`)
    ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE `hotel_facilities` (
  `hotel_id` INT UNSIGNED NOT NULL,
  `facility_id` INT UNSIGNED NOT NULL,
  PRIMARY KEY (`hotel_id`, `facility_id`),
  KEY `idx_hotel_facilities_facility_id` (`facility_id`),
  CONSTRAINT `fk_hotel_facilities_hotel` FOREIGN KEY (`hotel_id`) REFERENCES `hotels` (`id`)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT `fk_hotel_facilities_facility` FOREIGN KEY (`facility_id`) REFERENCES `facilities` (`id`)
    ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB;

-- -------------------------------------------------------------------------
-- GELOMBANG 6: INVENTORI HARIAN & TRANSAKSI BOOKING
-- -------------------------------------------------------------------------

CREATE TABLE `room_inventory` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `room_id` INT UNSIGNED NOT NULL,
  `date` DATE NOT NULL,
  `available_qty` INT UNSIGNED NOT NULL DEFAULT 0,
  `price` DECIMAL(12, 2) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_room_inventory_room_date` (`room_id`, `date`),
  CONSTRAINT `fk_room_inventory_room` FOREIGN KEY (`room_id`) REFERENCES `rooms` (`id`)
    ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE `bookings` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `customer_id` INT UNSIGNED NOT NULL,
  `room_id` INT UNSIGNED NOT NULL,
  `voucher_id` INT UNSIGNED DEFAULT NULL,
  `check_in` DATE NOT NULL,
  `check_out` DATE NOT NULL,
  `total_price` DECIMAL(12, 2) NOT NULL,
  `status` ENUM('pending', 'confirmed', 'checked_in', 'completed', 'cancelled') NOT NULL DEFAULT 'pending',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_bookings_customer_id` (`customer_id`),
  KEY `idx_bookings_room_id` (`room_id`),
  KEY `idx_bookings_voucher_id` (`voucher_id`),
  CONSTRAINT `fk_bookings_customer` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `fk_bookings_room` FOREIGN KEY (`room_id`) REFERENCES `rooms` (`id`)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `fk_bookings_voucher` FOREIGN KEY (`voucher_id`) REFERENCES `vouchers` (`id`)
    ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB;

-- -------------------------------------------------------------------------
-- GELOMBANG 7: PEMBAYARAN, PEMBATALAN, ULASAN, KOMPLAIN & KOMISI
-- -------------------------------------------------------------------------

CREATE TABLE `payments` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `booking_id` INT UNSIGNED NOT NULL,
  `amount` DECIMAL(12, 2) NOT NULL,
  `method` VARCHAR(50) NOT NULL COMMENT 'Contoh: Transfer Bank, QRIS, Kartu Kredit, E-Wallet',
  `status` ENUM('pending', 'paid', 'failed', 'refunded') NOT NULL DEFAULT 'pending',
  `pay_date` DATETIME DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_payments_booking_id` (`booking_id`),
  CONSTRAINT `fk_payments_booking` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`)
    ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE `cancellations` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `booking_id` INT UNSIGNED NOT NULL,
  `requested_by_customer_id` INT UNSIGNED NOT NULL,
  `reason` TEXT NOT NULL,
  `refund_amt` DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
  `status` ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
  `approved_by_user_id` INT UNSIGNED DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_cancellations_booking_id` (`booking_id`),
  KEY `idx_cancellations_customer` (`requested_by_customer_id`),
  KEY `idx_cancellations_approved_by` (`approved_by_user_id`),
  CONSTRAINT `fk_cancellations_booking` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT `fk_cancellations_customer` FOREIGN KEY (`requested_by_customer_id`) REFERENCES `customers` (`id`)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `fk_cancellations_approved_by` FOREIGN KEY (`approved_by_user_id`) REFERENCES `users` (`id`)
    ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE `complaints` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `customer_id` INT UNSIGNED NOT NULL,
  `booking_id` INT UNSIGNED NOT NULL,
  `subject` VARCHAR(150) NOT NULL,
  `message` TEXT NOT NULL,
  `status` ENUM('open', 'in_progress', 'resolved', 'closed') NOT NULL DEFAULT 'open',
  `handled_by_user_id` INT UNSIGNED DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_complaints_customer` (`customer_id`),
  KEY `idx_complaints_booking` (`booking_id`),
  KEY `idx_complaints_handled_by` (`handled_by_user_id`),
  CONSTRAINT `fk_complaints_customer` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `fk_complaints_booking` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT `fk_complaints_handled_by` FOREIGN KEY (`handled_by_user_id`) REFERENCES `users` (`id`)
    ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE `reviews` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `booking_id` INT UNSIGNED NOT NULL,
  `customer_id` INT UNSIGNED NOT NULL,
  `rating` TINYINT UNSIGNED NOT NULL COMMENT 'Skala 1 sampai 5',
  `comment` TEXT DEFAULT NULL,
  `reply_comment` TEXT DEFAULT NULL,
  `reply_date` DATETIME DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_reviews_booking_id` (`booking_id`),
  KEY `idx_reviews_customer` (`customer_id`),
  CONSTRAINT `fk_reviews_booking` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT `fk_reviews_customer` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE `commissions` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `booking_id` INT UNSIGNED NOT NULL,
  `partner_id` INT UNSIGNED NOT NULL,
  `commission_rate` DECIMAL(5, 2) NOT NULL COMMENT 'Persentase komisi platform, misal 10.00 (%)',
  `earnings_amount` DECIMAL(12, 2) NOT NULL COMMENT 'Pendapatan bersih diterima Partner',
  `platform_share` DECIMAL(12, 2) NOT NULL COMMENT 'Potongan komisi untuk Platform',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_commissions_booking_id` (`booking_id`),
  KEY `idx_commissions_partner` (`partner_id`),
  CONSTRAINT `fk_commissions_booking` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT `fk_commissions_partner` FOREIGN KEY (`partner_id`) REFERENCES `partners` (`id`)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;
