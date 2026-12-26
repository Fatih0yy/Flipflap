# FlipPlay Modul 6 – Integrasi Frontend dengan Backend Modul 5

Project backend Laravel Modul 5 dipertahankan. Folder `frontend/` berisi frontend JavaScript murni + Vite yang diintegrasikan ke REST API backend tersebut.

## Ketentuan Demo Modul 6 yang dikerjakan
- Register dan login menggunakan API Laravel.
- JWT disimpan dan dikirim sebagai Bearer Token.
- Katalog media publik dari `GET /api/media`.
- Role user/creator, menu Creator Studio hanya untuk creator.
- Route guard frontend untuk login dan role; backend tetap mengamankan endpoint creator dengan middleware role.
- Creator tambah, edit, dan hapus media.
- Upload cover menggunakan `FormData` tanpa mengatur Content-Type manual.
- Loading state, error request, error validasi 422 per field, dan penanganan 401.
- README, `.env.example`, dokumentasi API, dan Postman Collection backend.

## Menjalankan backend
Dari folder `FlipPlay_Demo_Modul5_Lengkap` (folder yang berisi `artisan`):

```powershell
composer install
Copy-Item .env.example .env
php artisan key:generate
```

Pastikan MySQL aktif dan database `flipplay` sudah dibuat. Atur `.env` DB dan APP_URL, lalu:

```powershell
php artisan vendor:publish --provider="Tymon\JWTAuth\Providers\LaravelServiceProvider"
php artisan jwt:secret
php artisan storage:link
php artisan config:clear
php artisan migrate --seed
php artisan route:list --path=api
php artisan serve
```

Jangan jalankan `migrate:fresh` jika data lama perlu dipertahankan. Detail backend dan akun demo ada di `README.md`.

## Menjalankan frontend
Buka terminal kedua:

```powershell
cd frontend
Copy-Item .env.example .env
npm install
npm run dev
```

Buka alamat Vite yang muncul (biasanya `http://localhost:5173`). Frontend mengakses API default `http://127.0.0.1:8000/api`. Jika URL backend berbeda, ubah `VITE_API_BASE_URL` di frontend/.env lalu restart Vite.

## Akun uji dari seeder Modul 5
- Creator: `fatih@flipplay.test` / `password`
- User: `ega@flipplay.test` / `password`

Registrasi melalui UI akan selalu membuat role `user`, sesuai kebijakan backend. Creator role sudah disediakan seeder.

## Pengujian Demo
1. Register akun baru lalu login; token tersimpan.
2. Login user seed, cek menu Creator Studio tidak tampil.
3. Coba buka `#/studio` langsung sebagai user; akses ditolak.
4. Logout, login creator seed; Creator Studio tampil.
5. Tambah konten tanpa cover dan dengan cover; cek tampil di katalog.
6. Coba data invalid untuk melihat error validasi.
7. Edit konten dan hapus dengan konfirmasi.
8. Logout; token/session lokal terhapus.
9. Coba API protected tanpa token atau dengan token invalid; Laravel harus memberi 401.
10. Coba endpoint creator memakai token user; Laravel harus memberi 403.

## Catatan keamanan
Penyimpanan token menggunakan `localStorage` sebagai pola sederhana untuk tugas demo. Untuk aplikasi produksi, pertimbangkan cookie HttpOnly/Secure/SameSite dan mitigasi XSS. Route guard frontend bukan pengganti middleware backend.
