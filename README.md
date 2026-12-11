# Zona Penyintas

Game survival di kota Bandung pasca-kiamat. Kamu seorang penyintas yang harus bertahan hidup dari hari ke hari, menjelajahi kota, mencari perbekalan, dan menjaga kondisi badan tetap hidup.

## Cara Bermain

Buat penyintas baru, lalu jelajahi peta Bandung. Pilih lokasi tujuan, berjalan kaki ke sana, dan perhatikan jarak, waktu tempuh, serta kondisi badanmu selama perjalanan. Setiap perjalanan mengurangi lapar, haus, dan energi. Kalau energi habis, istirahatlah dulu sebelum berjalan lagi.

Setibanya di lokasi, baca deskripsi tempatnya dan bersiap untuk masuk dan mencari barang di dalamnya.

## Fitur

- Peta kecil Bandung dengan 5 lokasi: Alun-Alun Bandung, Asia-Afrika, Gedung Sate, Pasar Baru, dan Stasiun Bandung
- Peta kota dan tampilan peta dunia untuk melihat jarak antar lokasi
- Berjalan kaki antar lokasi dengan jarak kilometer, waktu tempuh, dan pengurangan lapar, haus, dan energi
- Statistik penyintas: HP, lapar, haus, energi, radiasi, bensin, dan Rupiah
- Jam dan hari dalam game yang berjalan seiring perjalanan dan istirahat
- Masuk lokasi: Cari untuk mencari barang dengan timer 15 detik, atau Berburu untuk melawan musuh di grid pertarungan
- Tas penyintas dengan kategori barang, halaman, dan panel karakter dengan level dan pengalaman
- Tampilan loot dan tas yang ringkas: grid barang di kiri, panel lokasi dan karakter di kanan, bar navigasi di bawah
- Pertarungan grid 7x7: layar battle native Kotlin (Jetpack Compose) yang dirender dari battle-ui.json (hasil bedah REA screenshot Day R) — panel kiri (kartu pemain + kartu aksi), field 7x7, panel kanan (kartu musuh), dock Kabur + Akhiri Putaran; mesin combat tetap JavaScript, Kotlin hanya tampilannya; kalau battle-ui.json gagal dimuat, game otomatis pakai layar combat HTML (fullscreen + panel floating). AP 10 per giliran (isi ulang +1 kalau beraksi, +2 kalau diam), Pindah 1 AP/petak (BFS, terhalang pohon/batu/tunggul), kartu aksi Tinju (6-10, 1 AP) dan Parang Tua (10-25, 2 AP, perlu parang di Tas) dengan % kena, critical 10% (damage x1,5), peluang kena 92 - jarak x 4, angka damage melayang + MISS/CRITICAL, Bertahan (damage musuh setengah), Pakai Item di tengah combat, hadiah menang Rupiah + XP + barang; musuh Gagak Bandung, Serigala Cikapundung, atau Tawon Besi (acak), bisa muncul saat berjalan di peta atau setelah Cari (35%)
- Musik latar dan efek suara, plus video intro saat aplikasi dibuka, lalu logo Zona Penyintas (fade in/out 4 detik) dan loading menu sekitar 12 detik
- Menu utama, profil penyintas, dan pengaturan bahasa, suara, musik, dan server
- Save lokal yang tersimpan di perangkat
