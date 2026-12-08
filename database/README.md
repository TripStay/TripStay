# Sistem Booking & Manajemen Hotel

Repository ini berisi skema database, data awal (seed), dan konfigurasi koneksi database MySQL/MariaDB untuk project **Sistem Booking & Manajemen Hotel**.

## Struktur Folder

```text
booking-hotel/
├── config/
│   └── database.php      # Koneksi database menggunakan PHP PDO
├── database/
│   ├── schema.sql        # Skema database db_booking_hotel (17 tabel)
│   └── seed.sql          # Data dummy awal untuk testing/demo
├── .gitignore
└── README.md
```

## Cara Setup di Lokal (XAMPP)

1. Pastikan folder project berada di direktori `htdocs` XAMPP (contoh: `C:\xampp\htdocs\booking-hotel`).
2. Buka **XAMPP Control Panel**, lalu jalankan **Apache** dan **MySQL**.
3. Buka **phpMyAdmin** di browser (`http://localhost/phpmyadmin`).
4. Import file `database/schema.sql` untuk membuat database `db_booking_hotel` beserta 17 tabel relasionalnya.
5. Import file `database/seed.sql` ke database `db_booking_hotel` untuk mengisi data dummy awal.
6. Sesuaikan pengaturan koneksi di `config/database.php` jika username/password MySQL lokal berbeda:
   - `host`: `localhost`
   - `db_name`: `db_booking_hotel`
   - `username`: `root`
   - `password`: `""` (kosong, default XAMPP)

## Akun Dummy (dari `database/seed.sql`)

Seluruh akun dummy di bawah menggunakan password default: `password123`

| Role | Email |
| :--- | :--- |
| `Super_Admin` | `superadmin@hoteldemo.test` |
| `Admin` | `admin.verif@hoteldemo.test` |
| `Customer_Support` | `cs.bantuan@hoteldemo.test` |
| `Partner` | `partner.nusantara@hoteldemo.test` |
| `Partner` | `partner.samudra@hoteldemo.test` |
| `Customer` | `budi.santoso@example.test` |
| `Customer` | `siti.rahma@example.test` |
| `Customer` | `andi.wijaya@example.test` |
