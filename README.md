# FlipPlay Demo Modul 5 — Laravel 12 REST API

Project ini merupakan gabungan source **FlipPlay Demo Modul 4** dan pengembangan **Modul 5**. Modul 4 menjadi dasar (CRUD/koleksi media), lalu Modul 5 menambahkan JWT Authentication, role `user`/`creator`, Creator Studio, dan upload cover.

## Persyaratan
- PHP 8.2 atau lebih baru dengan ekstensi PDO MySQL, OpenSSL, Mbstring, Tokenizer, XML, Ctype, JSON, dan Fileinfo aktif.
- Composer 2.
- MySQL melalui Laragon/XAMPP.
- Postman untuk menguji endpoint.

> Folder `vendor` tidak disertakan dalam ZIP. Folder itu dibuat otomatis saat `composer install` dijalankan di komputer kamu.

## 1. Persiapan awal
Ekstrak ZIP, buka folder `FlipPlay_Demo_Modul5_Lengkap` di VS Code, lalu buka terminal pada folder yang berisi file `artisan`.

Salin file environment:

```powershell
Copy-Item .env.example .env
```

Pasang dependency Laravel dan JWT:

```powershell
composer install
```

Buat application key:

```powershell
php artisan key:generate
```

## 2. Siapkan database
Jalankan MySQL di Laragon/XAMPP, lalu buat database bernama `flipplay`.
Pastikan `.env` berisi pengaturan berikut (sesuaikan username/password MySQL jika berbeda):

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=flipplay
DB_USERNAME=root
DB_PASSWORD=
APP_URL=http://127.0.0.1:8000
```

## 3. Siapkan JWT dan upload

```powershell
php artisan vendor:publish --provider="Tymon\JWTAuth\Providers\LaravelServiceProvider"
php artisan jwt:secret
php artisan storage:link
php artisan config:clear
```

## 4. Jalankan migration dan data awal

```powershell
php artisan migrate --seed
```

Perintah ini membuat tabel users, media, media_user dan kolom role/upload. Seeder membuat akun demo:

| Role | Email | Password |
|---|---|---|
| Creator | fatih@flipplay.test | password |
| User | ega@flipplay.test | password |

Untuk database baru, `php artisan migrate:fresh --seed` juga bisa digunakan, tetapi perintah itu menghapus seluruh tabel dan data pada database yang dipilih. Jangan gunakan jika ada data yang perlu disimpan.

## 5. Jalankan server

```powershell
php artisan route:list --path=api
php artisan serve
```

API tersedia di `http://127.0.0.1:8000`. Buka `http://127.0.0.1:8000/` untuk mengecek status aplikasi.

## 6. Endpoint API

### Public
- `POST /api/auth/register` — daftar akun (role otomatis `user`).
- `POST /api/auth/login` — login dan mendapatkan JWT.
- `GET /api/media` — katalog media.
- `GET /api/media?search=inter` — pencarian media.
- `GET /api/media/{media}` — detail media.

### Wajib Bearer Token
- `POST /api/auth/logout` — logout.
- `GET /api/me` — profil akun aktif.
- `GET /api/users/{user}/collection` — lihat koleksi akun sendiri.
- `POST /api/users/{user}/collection/{media}` — tambah ke koleksi sendiri.
- `DELETE /api/users/{user}/collection/{media}` — hapus dari koleksi sendiri.

### Creator only
- `POST /api/creator/media` — buat media dan unggah cover opsional.
- `PUT /api/creator/media/{media}` — ubah media.
- `POST /api/creator/media/{media}` — update multipart (sertakan `_method=PUT`).
- `DELETE /api/creator/media/{media}` — hapus media.

## 7. Upload cover melalui Postman
Pilih Body → form-data:
- `title`, `type`, `genre` (teks; wajib saat create)
- `duration` (angka; opsional)
- `file` (file JPEG/PNG/JPG/WEBP maksimal 2 MB; opsional)

File tersimpan di `storage/app/public/covers`. URL publik ditampilkan pada properti `file_url` setelah `storage:link` berhasil.

## 8. Postman
Import file `postman/FlipPlay-Modul5.postman_collection.json`. Login request menyimpan token pada collection variable `token`; gunakan Bearer Token untuk request protected.

Akun user `ega@flipplay.test` seharusnya mendapat status `403` ketika mencoba Creator Studio. Akun creator `fatih@flipplay.test` dapat mengelola media. Logout membuat token tidak berlaku lagi.

## 9. File inti
- `artisan`, `composer.json`, `bootstrap/app.php`: fondasi Laravel 12.
- `routes/api.php`: daftar endpoint API.
- `app/Http/Controllers/Api`: logika API.
- `app/Http/Middleware/RoleMiddleware.php`: pembatasan role.
- `app/Models`: model User dan Media serta relasinya.
- `database/migrations`: struktur tabel.
- `database/seeders`: akun dan media contoh.
- `config/auth.php`: guard JWT.
