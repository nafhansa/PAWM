# Veriqu (aplikasi mobile)

Katalog menu kafe dan direktori kafe Bandung dengan ulasan yang tidak bisa digandakan: satu akun cuma bisa mengulas satu menu sekali. Dibuat dengan React Native (Expo SDK 58, Expo Router) untuk II3140, terhubung ke backend Veriqu (4 service PocketBase di STB, lihat repo `Kebutuhan-TST`).

## Menjalankan

```bash
npm install
cp .env.example .env          # isi EXPO_PUBLIC_API_URL bila server bukan veriqu.stei.fun
npx expo start -c             # scan QR dengan Expo Go
```

HP dan laptop tidak satu jaringan? Pakai `npx expo start -c --tunnel`.

Akun demo: buat sendiri lewat layar Daftar di aplikasi. Katalog dan direktori kafe bisa dibuka tanpa akun; favorit dan ulasan butuh login.

## Layar dan navigasi

Stack di luar, tab di dalam (Expo Router, `src/navigation/AppNavigator.js`):

| Layar | Berkas | Isi |
|---|---|---|
| Menu (tab) | `src/app/(tabs)/index.js` | Cari, filter kategori, urut harga, tarik untuk segarkan |
| Kafe (tab) | `src/app/(tabs)/cafes.js` | Direktori kafe Bandung, filter kecamatan, gulir tanpa batas |
| Favorit (tab) | `src/app/(tabs)/favorites.js` | Menu yang disimpan akun ini |
| Profil (tab) | `src/app/(tabs)/profile.js` | Info akun, keluar, tentang |
| Detail menu | `src/app/product/[id].js` | Harga, resep, simpan favorit, tulis dan baca ulasan |
| Detail kafe | `src/app/cafe/[id].js` | Alamat, jam buka, fasilitas, petunjuk arah |
| Masuk, Daftar | `src/app/login.js`, `src/app/register.js` | Form dengan validasi, dibuka sebagai modal |

## Integrasi API

Semua panggilan ke server ada di `src/services/ApiService.js`: batas waktu 10 detik, pesan galat berbahasa Indonesia, dan fungsi `toProduct`/`toCafe`/`toReview` yang menerjemahkan record PocketBase ke bentuk yang dipakai layar. Token login disimpan `AuthContext` di AsyncStorage. Setiap layar menangani tiga keadaan: memuat, gagal (dengan Coba lagi), dan kosong. Bila server tidak terjangkau, Beranda menawarkan mode data contoh.

Dokumentasi endpoint: `https://veriqu.stei.fun/api/docs/`.

## Tampilan

Palet "Sogan & Nila" dari batik keraton Jawa (cokelat soga, biru nila, latar gading, aksen prada). Motif tumpal di bawah header dan kawung di layar Masuk, banner, dan kartu menu dibuat dari View biasa, tanpa gambar.

## Data

Menu, harga, dan resep adalah data contoh tim Veriqu, bukan menu kafe tertentu. Direktori kafe berasal dari OpenStreetMap (© kontributor OpenStreetMap, ODbL 1.0).
