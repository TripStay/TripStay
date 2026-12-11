-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Waktu pembuatan: 11 Des 2026 pada 12.05
-- Versi server: 10.4.32-MariaDB
-- Versi PHP: 8.0.30

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `db_booking_villa`
--

-- --------------------------------------------------------

--
-- Struktur dari tabel `bookings`
--

CREATE TABLE `bookings` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `customer_id` bigint(20) UNSIGNED NOT NULL,
  `room_id` bigint(20) UNSIGNED NOT NULL,
  `voucher_id` bigint(20) UNSIGNED DEFAULT NULL,
  `booking_code` varchar(255) NOT NULL,
  `check_in` date NOT NULL,
  `check_out` date NOT NULL,
  `discount_amount` decimal(12,2) NOT NULL DEFAULT 0.00,
  `total_price` decimal(12,2) NOT NULL,
  `status` enum('pending','paid','confirmed','checked_in','completed','cancelled') NOT NULL DEFAULT 'pending',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `bookings`
--

INSERT INTO `bookings` (`id`, `customer_id`, `room_id`, `voucher_id`, `booking_code`, `check_in`, `check_out`, `discount_amount`, `total_price`, `status`, `created_at`, `updated_at`) VALUES
(1, 1, 1, NULL, 'TRP-REV-58979', '2026-11-01', '2026-11-03', 0.00, 2500000.00, 'completed', '2026-12-11 10:59:38', '2026-12-11 10:59:38'),
(2, 1, 2, NULL, 'TRP-REV-32318', '2026-11-05', '2026-11-07', 0.00, 3200000.00, 'completed', '2026-12-11 10:59:38', '2026-12-11 10:59:38'),
(3, 1, 3, NULL, 'TRP-REV-64655', '2026-11-10', '2026-11-12', 0.00, 2200000.00, 'completed', '2026-12-11 10:59:38', '2026-12-11 10:59:38'),
(4, 1, 4, NULL, 'TRP-REV-36321', '2026-11-15', '2026-11-17', 0.00, 1900000.00, 'completed', '2026-12-11 10:59:38', '2026-12-11 10:59:38'),
(5, 1, 5, NULL, 'TRP-REV-67639', '2026-11-20', '2026-11-22', 0.00, 2700000.00, 'completed', '2026-12-11 10:59:38', '2026-12-11 10:59:38');

-- --------------------------------------------------------

--
-- Struktur dari tabel `customers`
--

CREATE TABLE `customers` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED DEFAULT NULL,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `phone` varchar(30) DEFAULT NULL,
  `address` text DEFAULT NULL,
  `id_number` varchar(50) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `customers`
--

INSERT INTO `customers` (`id`, `user_id`, `name`, `email`, `phone`, `address`, `id_number`, `created_at`, `updated_at`) VALUES
(1, 2, 'Budi Santoso', 'budi@tripstay.com', '081234567890', 'Jl. Sudirman No. 10, Jakarta', '3171012345670001', '2026-12-11 03:47:22', '2026-12-11 03:47:22');

-- --------------------------------------------------------

--
-- Struktur dari tabel `failed_jobs`
--

CREATE TABLE `failed_jobs` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `uuid` varchar(255) NOT NULL,
  `connection` text NOT NULL,
  `queue` text NOT NULL,
  `payload` longtext NOT NULL,
  `exception` longtext NOT NULL,
  `failed_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `hotels`
--

CREATE TABLE `hotels` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(255) NOT NULL,
  `city` varchar(255) NOT NULL,
  `address` text NOT NULL,
  `description` text DEFAULT NULL,
  `rating` decimal(2,1) NOT NULL DEFAULT 0.0,
  `image_url` varchar(255) DEFAULT NULL,
  `facilities` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`facilities`)),
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `hotels`
--

INSERT INTO `hotels` (`id`, `name`, `city`, `address`, `description`, `rating`, `image_url`, `facilities`, `created_at`, `updated_at`) VALUES
(1, 'TripStay Resort Seminyak', 'Bali', 'Jl. Kayu Aya No. 88, Seminyak, Badung, Bali', 'Resort modern dekat pantai Seminyak dengan kolam renang infinity.', 4.8, 'https://images.unsplash.com/photo-1566073771259-6a8506099945', '[\"WiFi\",\"Swimming Pool\",\"Spa\",\"Restaurant\",\"Parking\"]', '2026-12-11 03:47:22', '2026-12-11 03:47:22'),
(2, 'TripStay Heritage Malioboro', 'Yogyakarta', 'Jl. Malioboro No. 45, Yogyakarta', 'Hotel strategis di jantung kota Yogyakarta.', 4.6, 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb', '[\"WiFi\",\"Restaurant\",\"Meeting Room\",\"Parking\"]', '2026-12-11 03:47:22', '2026-12-11 03:47:22'),
(3, 'Villa Puncak Serenity', 'Bogor', 'Jl. Raya Puncak KM 80, Cisarua, Bogor', 'Villa keluarga sejuk dengan pemandangan pegunungan dan kolam renang pribadi.', 4.8, 'https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?w=1000', '[\"Private Pool\",\"WiFi\",\"Dapur\",\"BBQ\",\"Parkir Luas\"]', '2026-12-11 10:54:06', '2026-12-11 10:54:06'),
(4, 'Ubud Tropical Haven Villa', 'Bali', 'Jl. Raya Ubud No. 45, Gianyar, Bali', 'Villa tropis bernuansa alam sawah Ubud dengan infinity pool.', 4.9, 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=1000', '[\"Infinity Pool\",\"WiFi\",\"Sarapan\",\"Spa\",\"Parkir\"]', '2026-12-11 10:54:06', '2026-12-11 10:54:06'),
(5, 'Lembang Pinewood Villa', 'Bandung', 'Jl. Maribaya No. 18, Lembang, Bandung Barat', 'Villa kayu estetik di tengah hutan pinus, cocok untuk staycation rombongan.', 4.7, 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=1000', '[\"WiFi\",\"Perapian\",\"Dapur\",\"BBQ\",\"Gazebo\"]', '2026-12-11 10:54:06', '2026-12-11 10:54:06'),
(6, 'Joglo Heritage Pool Villa', 'Yogyakarta', 'Jl. Kaliurang KM 10, Sleman, Yogyakarta', 'Perpaduan arsitektur joglo Jawa klasik dan fasilitas modern.', 4.8, 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1000', '[\"Private Pool\",\"WiFi\",\"Taman\",\"Dapur\",\"Parkir\"]', '2026-12-11 10:54:30', '2026-12-11 10:54:30'),
(7, 'Batu Highland View Villa', 'Malang', 'Jl. Abdul Gani Atas, Kota Batu, Malang', 'Villa modern dekat Jatim Park dengan rooftop view kota Batu.', 4.6, 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=1000', '[\"Private Pool\",\"Rooftop\",\"WiFi\",\"Karaoke\",\"BBQ\"]', '2026-12-11 10:54:30', '2026-12-11 10:54:30'),
(8, 'Senggigi Sunset Cliff Villa', 'Lombok', 'Jl. Raya Senggigi, Lombok Barat, NTB', 'Villa tepi pantai dengan pemandangan langsung matahari terbenam.', 4.9, 'https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?w=1000', '[\"Beachfront\",\"Infinity Pool\",\"WiFi\",\"Sarapan\",\"Bar\"]', '2026-12-11 10:54:30', '2026-12-11 10:54:30'),
(9, 'Kemang Urban Sanctuary Villa', 'Jakarta', 'Jl. Kemang Selatan VIII No. 12, Jakarta Selatan', 'Villa privat modern di tengah kota Jakarta dengan taman tropis dan kolam renang.', 4.7, 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=1000', '[\"Private Pool\",\"WiFi\",\"Smart TV\",\"Dapur\",\"Parkir\"]', '2026-12-11 10:56:08', '2026-12-11 10:56:08'),
(10, 'Bandungan Hilltop Breeze Villa', 'Semarang', 'Jl. Raya Bandungan KM 5, Kabupaten Semarang', 'Villa sejuk di lereng Gunung Ungaran dengan pemandangan kabut pagi.', 4.6, 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=1000', '[\"WiFi\",\"Water Heater\",\"BBQ\",\"Gazebo\",\"Parkir Luas\"]', '2026-12-11 10:56:08', '2026-12-11 10:56:08'),
(11, 'Citraland Residence Pool Villa', 'Surabaya', 'Kawasan Citraland Barat Blok C2, Surabaya', 'Villa eksklusif bergaya minimalis modern dengan keamanan 24 jam.', 4.7, 'https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?w=1000', '[\"Private Pool\",\"WiFi\",\"AC\",\"Dapur\",\"Security 24 Jam\"]', '2026-12-11 10:56:08', '2026-12-11 10:56:08'),
(12, 'Tawangmangu Lawu Retreat Villa', 'Solo', 'Jl. Raya Tawangmangu No. 32, Karanganyar, Solo', 'Villa bernuansa kayu dan batu alam di kaki Gunung Lawu.', 4.8, 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=1000', '[\"WiFi\",\"Perapian\",\"Water Heater\",\"Dapur\",\"BBQ\"]', '2026-12-11 10:56:08', '2026-12-11 10:56:08'),
(13, 'Komodo Horizon Cliff Villa', 'Labuan Bajo', 'Jl. Pantai Pede KM 3, Labuan Bajo, NTT', 'Villa mewah di tebing pantai dengan pemandangan langsung gugusan pulau Komodo.', 4.9, 'https://images.unsplash.com/photo-1573843981267-be1999ff37cd?w=1000', '[\"Infinity Pool\",\"Ocean View\",\"WiFi\",\"Sarapan\",\"Antar Jemput Bandara\"]', '2026-12-11 10:56:08', '2026-12-11 10:56:08'),
(14, 'Losari Breeze Beach Villa', 'Makassar', 'Jl. Metro Tanjung Bunga No. 88, Makassar', 'Villa tepi pantai dekat Tanjung Bunga dengan suasana santai.', 4.6, 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1000', '[\"Private Pool\",\"WiFi\",\"BBQ\",\"Parkir\",\"AC\"]', '2026-12-11 10:56:08', '2026-12-11 10:56:08'),
(15, 'Toba Caldera Lakeview Villa', 'Medan', 'Jl. Lingkar Samosir KM 7, Danau Toba, Sumatera Utara', 'Villa tenang menghadap langsung perairan Danau Toba yang asri.', 4.8, 'https://images.unsplash.com/photo-1505691938895-1758d7feb511?w=1000', '[\"Lake View\",\"WiFi\",\"Dapur\",\"Teras Luas\",\"Parkir\"]', '2026-12-11 10:56:08', '2026-12-11 10:56:08'),
(16, 'Bunaken Coral Cove Villa', 'Manado', 'Jl. Trans Sulawesi, Likupang, Manado', 'Villa tropis dekat titik snorkeling dengan taman kelapa pribadi.', 4.7, 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=1000', '[\"Beach Access\",\"Private Pool\",\"WiFi\",\"Sarapan\",\"Snorkeling Gear\"]', '2026-12-11 10:56:08', '2026-12-11 10:56:08'),
(17, 'Musi Riverside Heritage Villa', 'Palembang', 'Jl. Soekarno Hatta No. 55, Palembang', 'Villa keluarga modern dengan halaman rumput luas dan fasilitas lengkap.', 4.5, 'https://images.unsplash.com/photo-1600585154363-67eb9e2e2099?w=1000', '[\"Private Pool\",\"WiFi\",\"AC\",\"Dapur\",\"Parkir Luas\"]', '2026-12-11 10:56:08', '2026-12-11 10:56:08'),
(18, 'Tanjung Tinggi Granite Villa', 'Belitung', 'Jl. Pantai Tanjung Tinggi, Belitung', 'Villa eksotis di dekat pantai batu granit khas Belitung.', 4.8, 'https://images.unsplash.com/photo-1439130490301-25e322d88054?w=1000', '[\"Beachfront\",\"Private Pool\",\"WiFi\",\"Sarapan\",\"BBQ\"]', '2026-12-11 10:56:08', '2026-12-11 10:56:08');

-- --------------------------------------------------------

--
-- Struktur dari tabel `migrations`
--

CREATE TABLE `migrations` (
  `id` int(10) UNSIGNED NOT NULL,
  `migration` varchar(255) NOT NULL,
  `batch` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `migrations`
--

INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES
(1, '2014_10_12_000000_create_users_table', 1),
(2, '2014_10_12_100000_create_password_resets_table', 1),
(3, '2019_08_19_000000_create_failed_jobs_table', 1),
(4, '2019_12_14_000001_create_personal_access_tokens_table', 1),
(5, '2026_11_30_000001_add_role_to_users_table', 1),
(6, '2026_11_30_000002_create_customers_table', 1),
(7, '2026_11_30_000003_create_hotels_table', 1),
(8, '2026_11_30_000004_create_rooms_table', 1),
(9, '2026_11_30_000005_create_vouchers_table', 1),
(10, '2026_12_01_023255_create_bookings_table', 1),
(11, '2026_12_01_023256_add_discount_amount_to_bookings_table', 1),
(12, '2026_12_01_023300_create_payments_table', 1),
(13, '2026_12_01_023400_create_reviews_table', 1);

-- --------------------------------------------------------

--
-- Struktur dari tabel `password_resets`
--

CREATE TABLE `password_resets` (
  `email` varchar(255) NOT NULL,
  `token` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `payments`
--

CREATE TABLE `payments` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `booking_id` bigint(20) UNSIGNED NOT NULL,
  `amount` decimal(12,2) NOT NULL,
  `method` varchar(50) NOT NULL,
  `status` enum('pending','paid','failed','refunded') NOT NULL DEFAULT 'paid',
  `pay_date` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `personal_access_tokens`
--

CREATE TABLE `personal_access_tokens` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `tokenable_type` varchar(255) NOT NULL,
  `tokenable_id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(255) NOT NULL,
  `token` varchar(64) NOT NULL,
  `abilities` text DEFAULT NULL,
  `last_used_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `reviews`
--

CREATE TABLE `reviews` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `booking_id` bigint(20) UNSIGNED NOT NULL,
  `customer_id` bigint(20) UNSIGNED NOT NULL,
  `hotel_id` bigint(20) UNSIGNED NOT NULL,
  `rating` tinyint(3) UNSIGNED NOT NULL,
  `comment` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `reviews`
--

INSERT INTO `reviews` (`id`, `booking_id`, `customer_id`, `hotel_id`, `rating`, `comment`, `created_at`, `updated_at`) VALUES
(1, 1, 1, 1, 5, 'Villanya bersih banget, kolam renang privatnya hangat dan pemandangannya juara!', '2026-12-11 10:59:38', '2026-12-11 10:59:38'),
(2, 2, 1, 1, 5, 'Suasananya tenang dan cocok buat staycation keluarga. Pelayanan penjaga villa ramah sekali.', '2026-12-11 10:59:38', '2026-12-11 10:59:38'),
(3, 3, 1, 2, 4, 'Lokasi strategis dan dapurnya lengkap buat masak bareng, cuma sinyal WiFi di teras agak pelan.', '2026-12-11 10:59:38', '2026-12-11 10:59:38'),
(4, 4, 1, 3, 5, 'Foto sama aslinya 100% sesuai. Proses check-in pakai kode booking TripStay cepet banget!', '2026-12-11 10:59:38', '2026-12-11 10:59:38'),
(5, 5, 1, 4, 4, 'Kamar luas dan fasilitas BBQ-nya berfungsi dengan baik. Bakal balik lagi liburan selanjutnya!', '2026-12-11 10:59:38', '2026-12-11 10:59:38');

-- --------------------------------------------------------

--
-- Struktur dari tabel `rooms`
--

CREATE TABLE `rooms` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `hotel_id` bigint(20) UNSIGNED NOT NULL,
  `room_number` varchar(30) NOT NULL,
  `name` varchar(255) NOT NULL,
  `type` varchar(50) NOT NULL DEFAULT 'standard',
  `description` text DEFAULT NULL,
  `capacity` int(10) UNSIGNED NOT NULL DEFAULT 2,
  `base_price` decimal(12,2) NOT NULL,
  `status` enum('available','maintenance','unavailable') NOT NULL DEFAULT 'available',
  `image_url` varchar(255) DEFAULT NULL,
  `facilities` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`facilities`)),
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `rooms`
--

INSERT INTO `rooms` (`id`, `hotel_id`, `room_number`, `name`, `type`, `description`, `capacity`, `base_price`, `status`, `image_url`, `facilities`, `created_at`, `updated_at`) VALUES
(1, 1, '101', 'Deluxe Ocean View', 'deluxe', 'Kamar luas dengan balkon menghadap laut.', 2, 850000.00, 'available', 'https://images.unsplash.com/photo-1590490360182-c33d57733427', '[\"King Bed\",\"AC\",\"WiFi\",\"Balcony\",\"Smart TV\"]', '2026-12-11 03:47:22', '2026-12-11 03:47:22'),
(2, 1, '201', 'Family Suite Pool Access', 'suite', 'Suite keluarga dengan akses langsung ke kolam renang.', 4, 1500000.00, 'available', 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b', '[\"2 Queen Beds\",\"AC\",\"WiFi\",\"Pool Access\",\"Mini Bar\"]', '2026-12-11 03:47:22', '2026-12-11 03:47:22'),
(3, 2, '102', 'Standard Twin', 'standard', 'Kamar nyaman untuk perjalanan bisnis maupun liburan.', 2, 450000.00, 'available', 'https://images.unsplash.com/photo-1611892440504-42a792e24d32', '[\"Twin Beds\",\"AC\",\"WiFi\",\"Hot Shower\"]', '2026-12-11 03:47:22', '2026-12-11 03:47:22'),
(4, 3, 'V-101', 'Entire 3BR Mountain Villa', 'Villa', '3 kamar tidur luas, ruang keluarga, dan private pool.', 6, 1250000.00, 'available', 'https://images.unsplash.com/photo-1613977257363-707ba9348227?w=1000', '[\"AC\",\"WiFi\",\"Private Pool\",\"Water Heater\"]', '2026-12-11 10:54:06', '2026-12-11 10:54:06'),
(5, 4, 'V-201', 'Royal Jungle Pool Villa', 'Villa', 'Kamar king bed menghadap hutan tropis dengan kolam pribadi.', 4, 1850000.00, 'available', 'https://images.unsplash.com/photo-1540541338287-41700207dee6?w=1000', '[\"AC\",\"WiFi\",\"Bathtub\",\"Private Pool\"]', '2026-12-11 10:54:06', '2026-12-11 10:54:06'),
(6, 5, 'V-301', 'Pinewood Family Cabin', 'Villa', 'Kabin modern 2 lantai dengan balkon luas.', 6, 1100000.00, 'available', 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1000', '[\"WiFi\",\"Water Heater\",\"Dapur\",\"Smart TV\"]', '2026-12-11 10:54:06', '2026-12-11 10:54:06'),
(7, 6, 'V-401', 'Heritage 2BR Joglo Suite', 'Villa', '2 kamar tidur ber-AC dengan pendopo santai di tepi kolam.', 4, 950000.00, 'available', 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1000', '[\"AC\",\"WiFi\",\"Private Pool\",\"Smart TV\"]', '2026-12-11 10:54:30', '2026-12-11 10:54:30'),
(8, 7, 'V-501', 'Highland Rooftop Villa', 'Villa', '3 kamar tidur dengan ruang karaoke keluarga.', 8, 1350000.00, 'available', 'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?w=1000', '[\"AC\",\"WiFi\",\"Karaoke\",\"Private Pool\"]', '2026-12-11 10:54:30', '2026-12-11 10:54:30'),
(9, 8, 'V-601', 'Oceanfront Sunset Suite', 'Villa', 'Suite menghadap laut dengan teras pribadi.', 4, 1650000.00, 'available', 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=1000', '[\"AC\",\"WiFi\",\"Ocean View\",\"Private Pool\"]', '2026-12-11 10:54:30', '2026-12-11 10:54:30'),
(10, 9, 'V-701', 'Urban Executive 2BR Villa', 'Villa', '2 kamar tidur modern dengan ruang kerja dan akses langsung ke kolam.', 4, 1600000.00, 'available', 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?w=1000', '[\"AC\",\"WiFi\",\"Private Pool\",\"Workspace\"]', '2026-12-11 10:56:08', '2026-12-11 10:56:08'),
(11, 10, 'V-801', 'Ungaran View Family Villa', 'Villa', '3 kamar tidur hangat cocok untuk liburan keluarga besar.', 6, 980000.00, 'available', 'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?w=1000', '[\"WiFi\",\"Water Heater\",\"Dapur\",\"Balkon\"]', '2026-12-11 10:56:08', '2026-12-11 10:56:08'),
(12, 11, 'V-901', 'Modern Courtyard 3BR Villa', 'Villa', '3 kamar tidur luas dengan ruang makan keluarga dan patio santai.', 6, 1450000.00, 'available', 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=1000', '[\"AC\",\"WiFi\",\"Private Pool\",\"Smart TV\"]', '2026-12-11 10:56:08', '2026-12-11 10:56:08'),
(13, 12, 'V-1001', 'Lawu Pine Retreat Suite', 'Villa', '2 kamar tidur estetik dengan teras menghadap bukit pinus.', 4, 850000.00, 'available', 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=1000', '[\"WiFi\",\"Water Heater\",\"Balkon\",\"Smart TV\"]', '2026-12-11 10:56:08', '2026-12-11 10:56:08'),
(14, 13, 'V-1101', 'Flores Sunset Infinity Villa', 'Villa', 'Villa privat 1 lantai dengan deck kayu menghadap laut lepas.', 4, 2400000.00, 'available', 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=1000', '[\"AC\",\"WiFi\",\"Infinity Pool\",\"Bathtub\"]', '2026-12-11 10:56:08', '2026-12-11 10:56:08'),
(15, 14, 'V-1201', 'Tanjung Bunga 2BR Pool Villa', 'Villa', '2 kamar tidur luas dengan gazebo santai di tepi kolam.', 4, 1150000.00, 'available', 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=1000', '[\"AC\",\"WiFi\",\"Private Pool\",\"Dapur\"]', '2026-12-11 10:56:08', '2026-12-11 10:56:08'),
(16, 15, 'V-1301', 'Caldera Panoramic 2BR Villa', 'Villa', '2 kamar tidur dengan kaca besar menghadap danau.', 5, 1050000.00, 'available', 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=1000', '[\"WiFi\",\"Water Heater\",\"Lake View\",\"Smart TV\"]', '2026-12-11 10:56:08', '2026-12-11 10:56:08'),
(17, 16, 'V-1401', 'Coral Garden Pool Suite', 'Villa', 'Suite tropis luas dengan shower outdoor dan kolam privat.', 4, 1500000.00, 'available', 'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?w=1000', '[\"AC\",\"WiFi\",\"Private Pool\",\"Beach Access\"]', '2026-12-11 10:56:08', '2026-12-11 10:56:08'),
(18, 17, 'V-1501', 'Riverside 3BR Family Villa', 'Villa', '3 kamar tidur ber-AC dengan ruang tamu luas untuk acara keluarga.', 6, 1200000.00, 'available', 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=1000', '[\"AC\",\"WiFi\",\"Private Pool\",\"Smart TV\"]', '2026-12-11 10:56:08', '2026-12-11 10:56:08'),
(19, 18, 'V-1601', 'Granite Shore 2BR Villa', 'Villa', '2 kamar tidur tepi pantai dengan pemandangan batu granit ikonik.', 4, 1550000.00, 'available', 'https://images.unsplash.com/photo-1540518614846-7eded433c457?w=1000', '[\"AC\",\"WiFi\",\"Private Pool\",\"Ocean View\"]', '2026-12-11 10:56:08', '2026-12-11 10:56:08'),
(20, 1, 'DLX-102', 'TripStay Resort Seminyak - Deluxe Room', 'Deluxe', 'Kamar deluxe luas dengan balkon pemandangan taman.', 2, 650000.00, 'available', 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=1000', '[\"AC\",\"WiFi\",\"Smart TV\",\"Balkon\"]', '2026-12-11 10:57:49', '2026-12-11 10:57:49'),
(21, 2, 'DLX-202', 'TripStay Heritage Malioboro - Deluxe Room', 'Deluxe', 'Kamar deluxe luas dengan balkon pemandangan taman.', 2, 650000.00, 'available', 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=1000', '[\"AC\",\"WiFi\",\"Smart TV\",\"Balkon\"]', '2026-12-11 10:57:49', '2026-12-11 10:57:49'),
(22, 3, 'DLX-302', 'Villa Puncak Serenity - Deluxe Room', 'Deluxe', 'Kamar deluxe luas dengan balkon pemandangan taman.', 2, 650000.00, 'available', 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=1000', '[\"AC\",\"WiFi\",\"Smart TV\",\"Balkon\"]', '2026-12-11 10:57:49', '2026-12-11 10:57:49'),
(23, 4, 'DLX-402', 'Ubud Tropical Haven Villa - Deluxe Room', 'Deluxe', 'Kamar deluxe luas dengan balkon pemandangan taman.', 2, 650000.00, 'available', 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=1000', '[\"AC\",\"WiFi\",\"Smart TV\",\"Balkon\"]', '2026-12-11 10:57:49', '2026-12-11 10:57:49'),
(24, 5, 'DLX-502', 'Lembang Pinewood Villa - Deluxe Room', 'Deluxe', 'Kamar deluxe luas dengan balkon pemandangan taman.', 2, 650000.00, 'available', 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=1000', '[\"AC\",\"WiFi\",\"Smart TV\",\"Balkon\"]', '2026-12-11 10:57:49', '2026-12-11 10:57:49'),
(27, 1, 'STE-103', 'TripStay Resort Seminyak - Executive Suite', 'Suite', 'Suite mewah dengan ruang tamu terpisah dan bathtub.', 4, 1950000.00, 'available', 'https://images.unsplash.com/photo-1591088398332-8a7791972843?w=1000', '[\"AC\",\"WiFi\",\"Bathtub\",\"Private Pool\",\"Sarapan\"]', '2026-12-11 10:57:49', '2026-12-11 10:57:49'),
(28, 2, 'STE-203', 'TripStay Heritage Malioboro - Executive Suite', 'Suite', 'Suite mewah dengan ruang tamu terpisah dan bathtub.', 4, 1950000.00, 'available', 'https://images.unsplash.com/photo-1591088398332-8a7791972843?w=1000', '[\"AC\",\"WiFi\",\"Bathtub\",\"Private Pool\",\"Sarapan\"]', '2026-12-11 10:57:49', '2026-12-11 10:57:49'),
(29, 3, 'STE-303', 'Villa Puncak Serenity - Executive Suite', 'Suite', 'Suite mewah dengan ruang tamu terpisah dan bathtub.', 4, 1950000.00, 'available', 'https://images.unsplash.com/photo-1591088398332-8a7791972843?w=1000', '[\"AC\",\"WiFi\",\"Bathtub\",\"Private Pool\",\"Sarapan\"]', '2026-12-11 10:57:49', '2026-12-11 10:57:49'),
(30, 4, 'STE-403', 'Ubud Tropical Haven Villa - Executive Suite', 'Suite', 'Suite mewah dengan ruang tamu terpisah dan bathtub.', 4, 1950000.00, 'available', 'https://images.unsplash.com/photo-1591088398332-8a7791972843?w=1000', '[\"AC\",\"WiFi\",\"Bathtub\",\"Private Pool\",\"Sarapan\"]', '2026-12-11 10:57:49', '2026-12-11 10:57:49'),
(31, 5, 'STE-503', 'Lembang Pinewood Villa - Executive Suite', 'Suite', 'Suite mewah dengan ruang tamu terpisah dan bathtub.', 4, 1950000.00, 'available', 'https://images.unsplash.com/photo-1591088398332-8a7791972843?w=1000', '[\"AC\",\"WiFi\",\"Bathtub\",\"Private Pool\",\"Sarapan\"]', '2026-12-11 10:57:49', '2026-12-11 10:57:49');

-- --------------------------------------------------------

--
-- Struktur dari tabel `users`
--

CREATE TABLE `users` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `email_verified_at` timestamp NULL DEFAULT NULL,
  `password` varchar(255) NOT NULL,
  `role` enum('customer','admin') NOT NULL DEFAULT 'customer',
  `remember_token` varchar(100) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `users`
--

INSERT INTO `users` (`id`, `name`, `email`, `email_verified_at`, `password`, `role`, `remember_token`, `created_at`, `updated_at`) VALUES
(1, 'Admin TripStay', 'admin@tripstay.com', NULL, '$2y$10$zO5m1C5MI17D3rLdp8qvH.VsfeJxCSZ9nicNIHjPwHidyxaKFUCMy', 'admin', NULL, '2026-12-11 03:47:22', '2026-12-11 03:47:22'),
(2, 'Budi Santoso', 'budi@tripstay.com', NULL, '$2y$10$JyCQUlX7TgmDVA9SsGUcg.nx7vXITBkxGhUIKdrWmEu8I5rn7nHzy', 'customer', NULL, '2026-12-11 03:47:22', '2026-12-11 03:47:22');

-- --------------------------------------------------------

--
-- Struktur dari tabel `vouchers`
--

CREATE TABLE `vouchers` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `code` varchar(50) NOT NULL,
  `name` varchar(255) NOT NULL,
  `discount_type` enum('percentage','fixed') NOT NULL DEFAULT 'percentage',
  `discount_value` decimal(12,2) NOT NULL,
  `min_transaction` decimal(12,2) NOT NULL DEFAULT 0.00,
  `max_discount` decimal(12,2) DEFAULT NULL,
  `quota` int(10) UNSIGNED DEFAULT NULL,
  `used_count` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `valid_from` date DEFAULT NULL,
  `valid_until` date DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `vouchers`
--

INSERT INTO `vouchers` (`id`, `code`, `name`, `discount_type`, `discount_value`, `min_transaction`, `max_discount`, `quota`, `used_count`, `valid_from`, `valid_until`, `is_active`, `created_at`, `updated_at`) VALUES
(1, 'TRIPSTAY10', 'Diskon 10% Pengguna Baru', 'percentage', 10.00, 300000.00, 200000.00, 100, 0, '2026-12-10', '2027-12-11', 1, '2026-12-11 03:47:22', '2026-12-11 03:47:22'),
(2, 'HEMAT50K', 'Potongan Langsung Rp 50.000', 'fixed', 50000.00, 250000.00, NULL, 50, 0, '2026-12-10', '2027-12-11', 1, '2026-12-11 03:47:22', '2026-12-11 03:47:22');

--
-- Indexes for dumped tables
--

--
-- Indeks untuk tabel `bookings`
--
ALTER TABLE `bookings`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `bookings_booking_code_unique` (`booking_code`);

--
-- Indeks untuk tabel `customers`
--
ALTER TABLE `customers`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `customers_email_unique` (`email`),
  ADD KEY `customers_user_id_foreign` (`user_id`);

--
-- Indeks untuk tabel `failed_jobs`
--
ALTER TABLE `failed_jobs`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `failed_jobs_uuid_unique` (`uuid`);

--
-- Indeks untuk tabel `hotels`
--
ALTER TABLE `hotels`
  ADD PRIMARY KEY (`id`);

--
-- Indeks untuk tabel `migrations`
--
ALTER TABLE `migrations`
  ADD PRIMARY KEY (`id`);

--
-- Indeks untuk tabel `password_resets`
--
ALTER TABLE `password_resets`
  ADD KEY `password_resets_email_index` (`email`);

--
-- Indeks untuk tabel `payments`
--
ALTER TABLE `payments`
  ADD PRIMARY KEY (`id`),
  ADD KEY `payments_booking_id_foreign` (`booking_id`);

--
-- Indeks untuk tabel `personal_access_tokens`
--
ALTER TABLE `personal_access_tokens`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `personal_access_tokens_token_unique` (`token`),
  ADD KEY `personal_access_tokens_tokenable_type_tokenable_id_index` (`tokenable_type`,`tokenable_id`);

--
-- Indeks untuk tabel `reviews`
--
ALTER TABLE `reviews`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `reviews_booking_id_unique` (`booking_id`),
  ADD KEY `reviews_customer_id_foreign` (`customer_id`),
  ADD KEY `reviews_hotel_id_foreign` (`hotel_id`);

--
-- Indeks untuk tabel `rooms`
--
ALTER TABLE `rooms`
  ADD PRIMARY KEY (`id`),
  ADD KEY `rooms_hotel_id_foreign` (`hotel_id`);

--
-- Indeks untuk tabel `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `users_email_unique` (`email`);

--
-- Indeks untuk tabel `vouchers`
--
ALTER TABLE `vouchers`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `vouchers_code_unique` (`code`);

--
-- AUTO_INCREMENT untuk tabel yang dibuang
--

--
-- AUTO_INCREMENT untuk tabel `bookings`
--
ALTER TABLE `bookings`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT untuk tabel `customers`
--
ALTER TABLE `customers`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT untuk tabel `failed_jobs`
--
ALTER TABLE `failed_jobs`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT untuk tabel `hotels`
--
ALTER TABLE `hotels`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=19;

--
-- AUTO_INCREMENT untuk tabel `migrations`
--
ALTER TABLE `migrations`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=14;

--
-- AUTO_INCREMENT untuk tabel `payments`
--
ALTER TABLE `payments`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT untuk tabel `personal_access_tokens`
--
ALTER TABLE `personal_access_tokens`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT untuk tabel `reviews`
--
ALTER TABLE `reviews`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT untuk tabel `rooms`
--
ALTER TABLE `rooms`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=34;

--
-- AUTO_INCREMENT untuk tabel `users`
--
ALTER TABLE `users`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT untuk tabel `vouchers`
--
ALTER TABLE `vouchers`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- Ketidakleluasaan untuk tabel pelimpahan (Dumped Tables)
--

--
-- Ketidakleluasaan untuk tabel `customers`
--
ALTER TABLE `customers`
  ADD CONSTRAINT `customers_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Ketidakleluasaan untuk tabel `payments`
--
ALTER TABLE `payments`
  ADD CONSTRAINT `payments_booking_id_foreign` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`) ON DELETE CASCADE;

--
-- Ketidakleluasaan untuk tabel `reviews`
--
ALTER TABLE `reviews`
  ADD CONSTRAINT `reviews_booking_id_foreign` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `reviews_customer_id_foreign` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `reviews_hotel_id_foreign` FOREIGN KEY (`hotel_id`) REFERENCES `hotels` (`id`) ON DELETE CASCADE;

--
-- Ketidakleluasaan untuk tabel `rooms`
--
ALTER TABLE `rooms`
  ADD CONSTRAINT `rooms_hotel_id_foreign` FOREIGN KEY (`hotel_id`) REFERENCES `hotels` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
