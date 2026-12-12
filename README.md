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
- Pertarungan grid 7x7 ala Extinct Survival (UI sama persis dengan battle ES): field battle fullscreen (grid selalu kotak, tidak melar), panel karakter + panel aksi (kiri) dan panel musuh (kanan) mengambang di atas field, dock Kabur + Akhiri Putaran di bawah; AP 10 per giliran (isi ulang +1 kalau beraksi, +2 kalau diam), Pindah 1 AP/petak (BFS, terhalang pohon/batu/tunggul), kartu aksi Pindah (1 AP/petak) + senjata yang terpasang saja (Tinju 6-10, 1 AP, kalau tidak ada senjata terpasang; Parang Tua 10-25, 2 AP, kalau parang dipasang di Tas) dengan % kena, critical 10% (damage x1,5), peluang kena 92 - jarak x 4, angka damage melayang + MISS/CRITICAL, Pakai Item di tengah combat, hadiah menang Rupiah + XP + barang; kalah -5% EXP dan HP jadi 20; musuh Gagak Bandung, Serigala Cikapundung, atau Tawon Besi (acak), bisa muncul saat berjalan di peta atau setelah Cari (35%)
- Musik latar dan efek suara, plus video intro saat aplikasi dibuka, lalu logo Zona Penyintas (fade in/out 4 detik) dan loading menu sekitar 12 detik
- Menu utama, profil penyintas, dan pengaturan bahasa, suara, musik, dan server
- Camp (markas): istirahat 2 jam (HP dan energi pulih penuh, radiasi -10), simpanan barang (pindah tumpukan tas <-> camp), dan pet
- Pet: 4 pilihan bergambar di Camp — Anjing Kampung (damage 4-8, 500 kredit), Kucing Liar (damage 3-6 menyerang 2x, 500 kredit), Gagak Bandung (damage 3-7 jarak jauh, 700 kredit), Anak Serigala (damage 6-11, 900 kredit); damage +1 per level, level dan nama tiap pet tersimpan sendiri, pet aktif punya profil di Camp dan gambarnya tampil di battle
- Dashboard (hub utama): kartu penyintas (level, XP, HP/energi/radiasi, Rupiah, senjata dan armor terpasang), slide otomatis tiap 4,5 detik (Top Up, Hadiah Harian, Faksi, Zone Pass, Camp & Pet), kartu Zone Pass, dan tombol Lanjutkan/Permainan Baru/Profil/Otorisasi + pengaturan
- Hadiah Harian: klaim sekali sehari di dashboard (+Rp200 + 1 barang acak)
- Peta Bandung 10 lokasi: Alun-Alun, Asia-Afrika, Gedung Sate, Pasar Baru, Stasiun, SPBU Pasirkaliki (peluang bensin 60%), Apotek Asia-Afrika, Bunker Inti Pertahanan (radiasi +3), Hutan Lembang, Terminal Cicaheum
- 87 item ES (28 senjata, 30 armor, 12 consumable, 19 material) dengan gambar asli ES; senjata melee bisa dipasang dan dipakai di battle (damage dari data ES), armor bisa dipasang dan menahan damage musuh (DEF); senjata api belum bisa dipakai (butuh sistem amunisi)
- 11 musuh (Gagak Bandung, Serigala Cikapundung, Tawon Besi + 8 musuh ES: Anjing Liar, Babi Hutan, Ular Berbisa, Preman Pasar, Bandit Jakarta, Pemburu Suku, Beruang, Macan Kumbang); gambar boss ES sudah ikut tersimpan untuk fase berikutnya
- Marker karakter di peta berupa gambar karakter (paperdoll); kalau ada mockup karakter ber-armor, marker memakai mockup itu
- Latar peta lukisan top-down yang disesuaikan dengan titik 10 POI (hutan pinus di Hutan Lembang, rel di Stasiun, aspal di SPBU, plaza di Alun-Alun, tanah retak di Bunker, halaman luas di Terminal, sungai di tepi kanan atas) dan ikut zoom/pan bersama sprite POI
- Zone Pass 100 level jalur Gratis + Premium (ala Elite Pass Extinct Survival): EXP Pass naik 1:1 dari EXP karakter, Premium dibuka 299 kredit dan hadiah premium level sebelumnya bisa diklaim mundur, level Pass bisa dibeli 5 kredit per level, hadiah puncak level 100 Premium Pisau + Zirah Elite Pass, tombol Klaim Semua dan badge hadiah menunggu di Dashboard
- Server Netlify satu repo (`netlify/functions/` + Netlify Blobs, deploy hanya bila file server berubah): redeem code kredit sekali pakai terikat kode save dan bisa diulang aman bila gagal di tengah, generate kode lewat endpoint admin ber-token, simpan online + muat save memakai kode save ZP + 8 angka unik buatan server tanpa daftar akun
- Save lokal yang tersimpan di perangkat

Tempa equipment di Camp: senjata dan armor terpasang sampai +10, stat +20% per level, biaya Rupiah + Besi Rongsokan, gagal reset ke +0; booster Pelindung Tempa 200 kredit dan Batu Keberuntungan 50 kredit dibeli langsung di panel Tempa.

Mode siang/malam mengikuti jam game: malam (18:00-05:59) peta menggelap, peluang encounter naik dari 35% ke 52%, dan konsumsi lapar/haus/energi 1,5x.

Kerajinan di Markas: 32 resep ala Extinct Survival (senjata, armor, konsumsi, material, senjata api rakitan, amunisi). Senjata api rakitan dan amunisi hanya dari kerajinan; item yang bisa diracik tidak lagi muncul di loot POI. Bahan langka dari drop musuh. Semua teks pemain Bahasa Indonesia.

Prolog popup 10 titik POI gaya Remotion saat Permainan Baru, lalu input nama pemain yang tampil di Profil, Beranda, dan battle.

Senjata api di battle: menembak jarak jauh sesuai jangkauan ES, 1 amunisi per tembakan, AP pistol 1 dan senapan 2. Slot senjata cadangan tampil di battle dan Profil.

Toko Rupiah di Markas: beli 5 barang kebutuhan persis Extinct Survival dan jual isi Tas per kelangkaan. Barang terpasang dan yang sudah ditempa tidak bisa dijual.
