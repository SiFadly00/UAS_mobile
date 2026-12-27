# Aplikasi Resep Makanan

Proyek ini terdiri dari REST API Express/MySQL (`resep-api`) dan aplikasi mobile/web Expo (`resep-app`).

## Persiapan database

Pastikan MySQL atau MariaDB berjalan pada host dan port yang tercantum di `resep-api/.env`, lalu jalankan `resep-api/schema.sql` melalui MySQL Workbench/phpMyAdmin atau:

```powershell
mysql -u root -p < resep-api\schema.sql
```

`resep-api/.env` sudah berisi konfigurasi lokal dan JWT secret acak. Sesuaikan `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, dan `JWT_SECRET` untuk komputer Anda. File `.env` tidak dimasukkan ke Git.

Jika database `resep_app` sudah pernah dibuat, tambahkan kolom media satu kali:

```powershell
mysql -u root -p < resep-api\migrations\001_add_recipe_media.sql
```

Setelah itu, buat tabel favorit pengguna dan pertahankan favorit yang sudah ada:

```powershell
mysql -u root -p < resep-api\migrations\002_share_recipes_and_user_favorites.sql
```

Resep dapat dilihat oleh semua pengguna dan pengunjung guest; hanya pemilik resep yang dapat mengubah atau menghapusnya. Favorit disimpan terpisah untuk masing-masing akun. Guest dapat melihat resep tanpa login, tetapi perlu masuk untuk mengunggah resep atau menyimpan favorit. Untuk mencari resep dari beberapa bahan, masukkan bahan dengan pemisah koma, misalnya `telur, micin, pasta`; resep yang cocok dengan jumlah bahan terbanyak ditampilkan lebih dahulu.

Setiap resep dapat memiliki satu foto (JPEG, PNG, WebP, HEIC; maksimal 10 MB) dan satu video (MP4, MOV, WebM; maksimal 50 MB). File disimpan di `resep-api/uploads` dan dapat diakses melalui endpoint resep publik. Sertakan folder tersebut dalam backup agar media pengguna tetap tersimpan.

## Menjalankan aplikasi

Terminal pertama:

```powershell
cd resep-api
npm.cmd run dev
```

Pastikan `http://localhost:3000/health` menampilkan `{"status":"ok"}`.

Terminal kedua:

```powershell
cd resep-app
npx.cmd expo start -c
```

Untuk Expo Go pada ponsel, ganti `EXPO_PUBLIC_API_URL` di `resep-app/.env` menjadi `http://IPV4-LAPTOP:3000` (alamat IPv4 dapat dilihat dengan `ipconfig`) dan pastikan firewall mengizinkan koneksi ke port 3000. Di web pada komputer yang sama, gunakan `http://localhost:3000`.

Untuk menampilkan logo Daily Cooking pada ikon aplikasi di layar utama ponsel, buat dan pasang ulang build Android setelah perubahan ikon (`npx.cmd expo run:android` atau build APK). Expo Go selalu memakai ikon Expo Go sendiri; logo Daily Cooking tetap tampil di dalam aplikasi.

Buat akun dari aplikasi, lalu login untuk mengelola resep. Setiap akun dapat melihat semua resep, tetapi hanya dapat mengelola resep miliknya sendiri.
