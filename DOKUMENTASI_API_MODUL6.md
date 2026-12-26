# FlipPlay API – Modul 5 Backend, Integrasi Modul 6

Base URL: `http://127.0.0.1:8000/api`

| Method | Endpoint | Akses | Kegunaan |
|---|---|---|---|
| POST | `/auth/register` | Public | Register, role otomatis user |
| POST | `/auth/login` | Public | Login dan menerima JWT |
| GET | `/media` | Public | Katalog media |
| GET | `/media?search=inter` | Public | Cari media berdasarkan judul |
| GET | `/media/{id}` | Public | Detail media |
| GET | `/me` | Bearer JWT | Profil user aktif |
| POST | `/auth/logout` | Bearer JWT | Logout |
| GET | `/users/{user}/collection` | Bearer JWT | Daftar koleksi |
| POST | `/users/{user}/collection/{media}` | Bearer JWT | Tambah ke koleksi |
| DELETE | `/users/{user}/collection/{media}` | Bearer JWT | Hapus dari koleksi |
| POST | `/creator/media` | JWT + creator | Tambah media + cover opsional |
| PUT | `/creator/media/{id}` | JWT + creator | Edit media |
| POST | `/creator/media/{id}` | JWT + creator | Edit multipart memakai `_method=PUT` |
| DELETE | `/creator/media/{id}` | JWT + creator | Hapus media |

## Register JSON
```json
{"name":"Nama","email":"user@example.com","password":"password123","password_confirmation":"password123"}
```

## Login JSON
```json
{"email":"fatih@flipplay.test","password":"password"}
```

Response auth berisi `user`, `access_token`, dan `token_type`. User resource berisi role, yang digunakan UI untuk menampilkan Creator Studio.

## Create media multipart/form-data
- `title`: string, required
- `type`: string, required
- `genre`: string, required
- `duration`: integer, optional
- `file`: image JPEG/PNG/WEBP, max 2 MB, optional

Header protected: `Authorization: Bearer <access_token>`

## Status umum
- 200/201: sukses
- 401: token tidak ada/tidak valid/sesi habis
- 403: role tidak punya akses
- 422: validasi gagal
