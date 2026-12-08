# Database TripStay (`db_tripstay`)

Skema MySQL / MariaDB terpadu untuk platform **TripStay** (Reservasi Villa dan Destinasi Wisata) pada mata kuliah Perancangan dan Pemrograman Web (PPW) dan Basis Data.

Skema ini mempertahankan seluruh **17 tabel ERD** awal tim (`roles`, `facilities`, `users`, `customers`, `partners`, `vouchers`, `hotels`, `hotel_photos`, `rooms`, `hotel_facilities`, `room_inventory`, `bookings`, `payments`, `cancellations`, `complaints`, `reviews`, `commissions`) serta menambahkan:
- Tabel ke-18 **`wisata_destinations`** untuk kebutuhan pemesanan destinasi wisata di frontend & API.
- Tabel **`personal_access_tokens`** untuk autentikasi API Laravel Sanctum.
- Penyesuaian tipe kunci `BIGINT UNSIGNED`, `timestamps`, kolom `booking_code` (`TS-VL-...` / `TS-TR-...`), status `'paid'`, dan rincian biaya pada `bookings`.

## Struktur File

```text
database/
|-- config/
|   `-- database.php      # Wrapper PDO opsional berbasis environment variable
|-- schema.sql              # DDL lengkap 19 tabel db_tripstay
|-- seed.sql                # Data awal Villa, Wisata, Voucher, Role & Akun Demo
`-- README.md
```

## Cara Import ke MySQL Lokal (Laragon / XAMPP)

1. Jalankan service **MySQL** dari Laragon atau XAMPP Control Panel.
2. Buka phpMyAdmin (`http://localhost/phpmyadmin`) atau terminal MySQL, lalu import berurutan:
   - `database/schema.sql`
   - `database/seed.sql`
   Atau via CLI:
   ```bash
   mysql -u root < database/schema.sql
   mysql -u root < database/seed.sql
   ```
3. Pastikan `backend/.env` Laravel mengarah ke database yang sama:
   ```env
   DB_CONNECTION=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=db_tripstay
   DB_USERNAME=root
   DB_PASSWORD=
   ```

## Akun Demo (`seed.sql`)

Seluruh akun demo memakai password: `password123`

| Role | Email |
| :--- | :--- |
| `Super_Admin` | `superadmin@tripstay.test` |
| `Admin` | `admin@tripstay.test` |
| `Customer_Support` | `cs@tripstay.test` |
| `Partner` | `partner.nusantara@tripstay.test` |
| `Partner` | `partner.bali@tripstay.test` |
| `Customer` | `naufal@tripstay.test` |
| `Customer` | `siti@tripstay.test` |
| `Customer` | `andi@tripstay.test` |
