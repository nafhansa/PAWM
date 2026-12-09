# Benchmark UI dan Alur Pengguna Veriqu

Tujuan Veriqu: membantu orang di Bandung menemukan kafe yang cocok untuk bekerja
(*work from cafe*) dan memilih menu berdasarkan ulasan yang bisa dipercaya
(satu akun, satu ulasan per menu).

## Aplikasi pembanding dan prinsip yang diambil

| Aplikasi | Pola yang bagus | Diterapkan di Veriqu |
| --- | --- | --- |
| Google Maps | Atribut tempat ("cocok untuk kerja", Wi-Fi) dan filter cepat berbentuk chip | Chip WiFi dan Area luar di layar Kafe, label "Cocok untuk kerja" pada kafe ber-WiFi |
| Yelp | Filter paling sering dipakai ditaruh di depan, satu baris, bisa digulir | Satu baris chip: fasilitas dulu, lalu kecamatan |
| Airbnb | Kartu berfoto besar, tombol hati langsung di kartu | Foto menu dan kafe, tombol simpan di pojok kartu menu |
| Tokopedia, Google Play | Sebaran bintang 5 sampai 1 di atas daftar ulasan | Ringkasan rata-rata dan batang sebaran bintang di detail menu |
| GoFood, GrabFood | Kategori sebagai chip, harga tebal di bawah nama | Chip kategori dengan status aktif nila, harga tebal |

## Keputusan visual

- Palet "Copal Caliber": nila #263F77, biru #4076B4, biru langit #5FB6E6, sitrun #E0DE50.
- Gradasi dipakai di tiga tempat saja: header, tombol utama, dan ilustrasi menu.
- Ikon: satu set (Ionicons gaya garis) lewat `src/components/Icon.js`, dengan ukuran baku 12, 14, 18, 22, dan 40.
- Gambar buatan AI diberi label "Ilustrasi"; foto berlisensi terbuka diberi kredit di bawahnya.
- Motif tumpal dan kawung dipertahankan sebagai identitas budaya (tema Tourism & Culture Exchange).
