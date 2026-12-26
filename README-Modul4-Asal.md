# FlipPlay Modul 4 – Laravel REST API

Pengembangan dari project PHP Native/OOP Modul 3 menjadi REST API Laravel 12.
Domain FlipPlay tetap dipakai: Media, User, dan koleksi media milik pengguna.

## Isi pengembangan
- CRUD Media: index, show, store, update, destroy.
- MySQL melalui Migration dan Eloquent ORM.
- Relasi many-to-many User <-> Media melalui tabel pivot `media_user`.
- Form Request Validation untuk POST/PATCH.
- API Resource dengan `whenLoaded()` untuk relasi.
- Pencarian media dengan `?search=kata`.
- Custom action menambah dan menghapus media dari koleksi pengguna.
- Seeder untuk data awal.
- Postman collection untuk pengujian.

## A. Persiapan project Laravel 12
Buka terminal di folder tempat project akan dibuat:

```bash
composer create-project laravel/laravel:^12.0 flipplay
cd flipplay
php artisan install:api
```

Salin isi folder `app`, `database`, dan `routes` dari paket ini ke project Laravel yang baru.
Jika Windows menanyakan apakah file akan diganti, file yang memang disediakan paket ini boleh diganti.
File `app/Models/User.php` menggantikan model User bawaan Laravel, tetapi tetap mempertahankan fitur dasar Laravel.

## B. Buat database
Jalankan MySQL melalui Laragon/XAMPP. Buat database bernama `flipplay`.

Sesuaikan `.env`:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=flipplay
DB_USERNAME=root
DB_PASSWORD=
```

Lalu jalankan:

```bash
php artisan config:clear
php artisan migrate --seed
php artisan route:list
php artisan serve
```

API berjalan di `http://127.0.0.1:8000`.

> `migrate:fresh --seed` menghapus seluruh tabel dan data dalam database yang sedang dipakai. Gunakan hanya jika data boleh dihapus.

## C. Endpoint utama

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/api/media` | Daftar media |
| GET | `/api/media?search=inter` | Cari judul media |
| POST | `/api/media` | Tambah media |
| GET | `/api/media/{id}` | Detail media + pengguna koleksi |
| PUT/PATCH | `/api/media/{id}` | Ubah media |
| DELETE | `/api/media/{id}` | Hapus media |
| GET | `/api/users/{user}/collection` | Lihat koleksi pengguna |
| POST | `/api/users/{user}/collection/{media}` | Tambah media ke koleksi |
| DELETE | `/api/users/{user}/collection/{media}` | Hapus media dari koleksi |

### Contoh body POST /api/media
Pilih Body > raw > JSON di Postman:

```json
{
  "title": "Dune",
  "type": "Movie",
  "genre": "Sci-Fi",
  "duration": 155
}
```

### Contoh body PATCH /api/media/1

```json
{
  "title": "Interstellar Remastered",
  "genre": "Science Fiction"
}
```

## D. Alur demo yang disarankan
1. `GET /api/media` – tunjukkan daftar media.
2. `POST /api/media` – tambahkan media baru.
3. `GET /api/media?search=Dune` – tunjukkan pencarian.
4. `GET /api/media/1` – tunjukkan detail beserta relasi pengguna.
5. `PATCH /api/media/1` – ubah data.
6. `GET /api/users/1/collection` – lihat koleksi pengguna.
7. `POST /api/users/1/collection/1` – tambahkan media ke koleksi.
8. Ulangi POST yang sama – harus ditolak dengan status 409.
9. `DELETE /api/users/1/collection/1` – hapus dari koleksi.
10. `DELETE /api/media/2` – hapus media.
11. Uji validasi dengan POST judul kosong – harus menghasilkan status 422.

ID data awal dapat dilihat melalui `GET /api/media` dan `GET /api/users/1/collection`. Jangan mengasumsikan ID jika database sudah pernah diisi.

## E. Status response yang digunakan
- `200 OK`: request berhasil mengambil/mengubah data atau custom action.
- `201 Created`: media berhasil dibuat.
- `204 No Content`: media berhasil dihapus.
- `404 Not Found`: data tidak ditemukan.
- `409 Conflict`: media sudah ada di koleksi pengguna.
- `422 Unprocessable Content`: input tidak lolos validasi.

## F. Hubungan dengan Modul 3
- `Media` tetap menjadi entitas utama seperti class Media pada Modul 3.
- `User` tetap mewakili pengguna FlipPlay.
- Array `$mediaList` dan `$collection` yang dahulu hanya tersimpan selama program berjalan kini digantikan oleh database MySQL.
- `MediaController` menangani request API, sedangkan `MediaResource` mengatur bentuk JSON.
- Relasi `belongsToMany` menyimpan koleksi pengguna di tabel pivot `media_user`.

## G. Catatan
Paket ini adalah source overlay untuk project Laravel 12, bukan instalasi Laravel lengkap. Folder `vendor`, `.env`, dan file inti framework dibuat oleh Composer/Laravel saat setup.
