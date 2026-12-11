-- =========================================================================
-- SEED DATA (DATA DUMMY / DEMO): SISTEM BOOKING & MANAJEMEN HOTEL
-- Catatan: Seluruh nama, email, dan nomor telepon di bawah adalah fiktif.
-- Default password untuk seluruh akun dummy di bawah adalah: password123
-- (Hash bcrypt standar PHP password_hash('password123', PASSWORD_BCRYPT))
-- =========================================================================

USE `db_booking_hotel`;

-- 1. ROLES (5 Peran Sesuai ERD)
INSERT INTO `roles` (`id`, `role_name`) VALUES
(1, 'Customer'),
(2, 'Partner'),
(3, 'Admin'),
(4, 'Super_Admin'),
(5, 'Customer_Support');

-- 2. FACILITIES
INSERT INTO `facilities` (`id`, `name`, `type`) VALUES
(1, 'Wi-Fi Gratis', 'Umum'),
(2, 'Kolam Renang Outdoor', 'Rekreasi'),
(3, 'Sarapan Prasmanan', 'Kuliner'),
(4, 'Pusat Kebugaran (Gym)', 'Olahraga'),
(5, 'Parkir Valet Gratis', 'Umum'),
(6, 'AC & Smart TV', 'Kamar'),
(7, 'Bathtub & Air Panas', 'Kamar'),
(8, 'Ruang Rapat (Meeting Room)', 'Bisnis');

-- 3. USERS (Akun Dummy untuk 5 Role)
INSERT INTO `users` (`id`, `email`, `password`, `phone`, `role_id`, `status`) VALUES
(1, 'superadmin@hoteldemo.test', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '081200000001', 4, 'active'),
(2, 'admin.verif@hoteldemo.test', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '081200000002', 3, 'active'),
(3, 'cs.bantuan@hoteldemo.test', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '081200000003', 5, 'active'),
(4, 'partner.nusantara@hoteldemo.test', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '081200000004', 2, 'active'),
(5, 'partner.samudra@hoteldemo.test', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '081200000005', 2, 'active'),
(6, 'budi.santoso@example.test', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '081200000006', 1, 'active'),
(7, 'siti.rahma@example.test', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '081200000007', 1, 'active'),
(8, 'andi.wijaya@example.test', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '081200000008', 1, 'active');

-- 4. CUSTOMERS
INSERT INTO `customers` (`id`, `user_id`, `full_name`, `point_balance`) VALUES
(1, 6, 'Budi Santoso (Dummy)', 250),
(2, 7, 'Siti Rahmawati (Dummy)', 120),
(3, 8, 'Andi Wijaya (Dummy)', 0);

-- 5. PARTNERS
INSERT INTO `partners` (`id`, `user_id`, `company_name`, `verify_status`, `verified_by_admin_id`) VALUES
(1, 4, 'PT Nusantara Hospitality Demo', 'verified', 2),
(2, 5, 'CV Samudra Resort Group Demo', 'verified', 2);

-- 6. VOUCHERS
INSERT INTO `vouchers` (`id`, `code`, `discount`, `min_booking`, `start_date`, `end_date`, `created_by_id`) VALUES
(1, 'LIBURANHEMAT50', 50000.00, 500000.00, '2026-11-01', '2026-12-31', 2),
(2, 'STAYCATION100', 100000.00, 1000000.00, '2026-11-01', '2026-12-31', 1);

-- 7. HOTELS
INSERT INTO `hotels` (`id`, `partner_id`, `name`, `description`, `address`, `city`, `status`, `verified_by_admin_id`) VALUES
(1, 1, 'Grand Menteng Plaza Hotel', 'Hotel bisnis modern di pusat kota Jakarta dengan akses mudah ke stasiun dan pusat perbelanjaan.', 'Jl. Raya Menteng Dummy No. 45', 'Jakarta', 'active', 2),
(2, 1, 'Bandung Highland Boutique', 'Penginapan sejuk bernuansa alam di dataran tinggi Dago dengan pemandangan pegunungan.', 'Jl. Dago Pakar Demo No. 12', 'Bandung', 'active', 2),
(3, 2, 'Kuta Sunset Beach Resort', 'Resor tepi pantai dengan kolam renang infinity dan pemandangan matahari terbenam.', 'Jl. Pantai Kuta Fiktif No. 88', 'Bali', 'active', 2);

-- 8. HOTEL_PHOTOS
INSERT INTO `hotel_photos` (`id`, `hotel_id`, `photo_url`) VALUES
(1, 1, 'assets/img/hotels/menteng-lobby.jpg'),
(2, 1, 'assets/img/hotels/menteng-pool.jpg'),
(3, 2, 'assets/img/hotels/bandung-view.jpg'),
(4, 3, 'assets/img/hotels/kuta-beachfront.jpg');

-- 9. ROOMS
INSERT INTO `rooms` (`id`, `hotel_id`, `room_name`, `room_type`, `base_price`, `capacity`) VALUES
(1, 1, 'Superior City View', 'Standard', 550000.00, 2),
(2, 1, 'Executive Deluxe King', 'Deluxe', 850000.00, 2),
(3, 2, 'Pine Forest Deluxe', 'Deluxe', 700000.00, 2),
(4, 2, 'Family Garden Suite', 'Suite', 1250000.00, 4),
(5, 3, 'Ocean Front Suite', 'Suite', 1500000.00, 2);

-- 10. HOTEL_FACILITIES
INSERT INTO `hotel_facilities` (`hotel_id`, `facility_id`) VALUES
(1, 1), (1, 3), (1, 4), (1, 5), (1, 6), (1, 8),
(2, 1), (2, 3), (2, 5), (2, 6), (2, 7),
(3, 1), (3, 2), (3, 3), (3, 5), (3, 6), (3, 7);

-- 11. ROOM_INVENTORY (Stok & Harga Harian Akhir November - Awal Desember 2026)
INSERT INTO `room_inventory` (`id`, `room_id`, `date`, `available_qty`, `price`) VALUES
(1, 1, '2026-11-28', 8, 550000.00),
(2, 1, '2026-11-29', 8, 550000.00),
(3, 2, '2026-11-28', 5, 850000.00),
(4, 2, '2026-11-29', 5, 850000.00),
(5, 3, '2026-12-01', 6, 700000.00),
(6, 3, '2026-12-02', 6, 700000.00),
(7, 4, '2026-12-05', 3, 1250000.00),
(8, 5, '2026-12-10', 4, 1500000.00);

-- 12. BOOKINGS (Skenario: 1 Completed, 1 Confirmed, 1 Cancelled)
INSERT INTO `bookings` (`id`, `customer_id`, `room_id`, `voucher_id`, `check_in`, `check_out`, `total_price`, `status`, `created_at`) VALUES
(1, 1, 2, 1, '2026-11-20', '2026-11-22', 1650000.00, 'completed', '2026-11-15 10:30:00'),
(2, 2, 3, NULL, '2026-12-01', '2026-12-03', 1400000.00, 'confirmed', '2026-11-24 14:15:00'),
(3, 3, 5, 2, '2026-12-10', '2026-12-11', 1400000.00, 'cancelled', '2026-11-25 09:00:00');

-- 13. PAYMENTS
INSERT INTO `payments` (`id`, `booking_id`, `amount`, `method`, `status`, `pay_date`) VALUES
(1, 1, 1650000.00, 'QRIS', 'paid', '2026-11-15 10:35:00'),
(2, 2, 1400000.00, 'Transfer Bank VA', 'paid', '2026-11-24 14:25:00'),
(3, 3, 1400000.00, 'E-Wallet', 'refunded', '2026-11-25 09:05:00');

-- 14. CANCELLATIONS (Untuk Booking #3)
INSERT INTO `cancellations` (`id`, `booking_id`, `requested_by_customer_id`, `reason`, `refund_amt`, `status`, `approved_by_user_id`) VALUES
(1, 3, 3, 'Perubahan jadwal dinas mendadak dari kantor.', 1400000.00, 'approved', 2);

-- 15. COMPLAINTS (Untuk Booking #1, ditangani CS)
INSERT INTO `complaints` (`id`, `customer_id`, `booking_id`, `subject`, `message`, `status`, `handled_by_user_id`) VALUES
(1, 1, 1, 'AC Kamar Kurang Dingin Saat Check-in', 'Suhu AC di kamar Executive sempat hangat di 1 jam pertama, namun teknisi sudah memperbaiki.', 'resolved', 3);

-- 16. REVIEWS (Untuk Booking #1 yang sudah completed)
INSERT INTO `reviews` (`id`, `booking_id`, `customer_id`, `rating`, `comment`, `reply_comment`, `reply_date`) VALUES
(1, 1, 1, 5, 'Lokasi sangat strategis, kamar bersih, dan respon staf cepat.', 'Terima kasih Kak Budi sudah menginap di Grand Menteng Plaza Hotel!', '2026-11-23 09:15:00');

-- 17. COMMISSIONS (Bagi Hasil Booking #1: 10% Platform, 90% Partner)
INSERT INTO `commissions` (`id`, `booking_id`, `partner_id`, `commission_rate`, `earnings_amount`, `platform_share`) VALUES
(1, 1, 1, 10.00, 1485000.00, 165000.00);
