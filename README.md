<div align="center">

<img src="app/src/main/assets/www/images/menu-bg.webp" width="100%" alt="Jalanan Bandung pasca-kiamat" />

<img src="app/src/main/assets/www/images/logo-zona-penyintas.png" width="340" alt="Logo Zona Penyintas" />

# ZONA PENYINTAS

### Bandung runtuh perlahan. Kau yang tertinggal harus bertahan.

Game survival RPG landscape berlatar Bandung pasca-kiamat. Jelajahi 10 lokasi
ikonik, cari perbekalan, rakit senjata, tempa perlengkapan, dan jangan mati
di Zona Merah.

![Android](https://img.shields.io/badge/Android-minSdk%2024-3FB950?style=for-the-badge&logo=android&logoColor=white)
![Kotlin](https://img.shields.io/badge/Kotlin-native-7F52FF?style=for-the-badge&logo=kotlin&logoColor=white)
![Versi](https://img.shields.io/badge/versi-0.3.6-D4A94E?style=for-the-badge)
![Bahasa](https://img.shields.io/badge/teks-Bahasa%20Indonesia-B91C1C?style=for-the-badge)

</div>

---

## Tentang Game

Kau terbangun di Alun-Alun Bandung, di antara tenda pengungsian yang sudah
kosong. Tidak ada yang datang menyelamatkan. Setiap langkah menguras lapar,
haus, dan tenaga; malam membuat perjalanan jauh lebih berbahaya; dan di luar
sana masih ada makanan, besi, dan obat — juga serigala, bandit, dan radiasi.

Zona Penyintas adalah game survival ala Extinct Survival dengan rasa
pertarungan grid taktis: berjalan antar lokasi di peta Bandung, mencari barang
di reruntuhan, berburu musuh, lalu pulang ke Markas untuk istirahat, merakit,
menempa, dan berbelanja.

## Fitur Utama

| Sistem | Isi |
| :--- | :--- |
| **Prolog** | Cerita pembuka dengan popup 10 titik lokasi di peta Bandung, lalu input nama penyintas |
| **Peta Bandung** | 10 lokasi dengan sprite bangunan rusak, latar lukisan, zoom cubit, dan rute perjalanan |
| **Siang / Malam** | Malam hari peta menggelap, peluang musuh naik, konsumsi badan 1,5x lebih cepat |
| **Pertarungan** | Grid taktis 7x7, 10 AP per giliran, senjata utama + cadangan, pet ikut menyerang |
| **Senjata Api** | Pistol, senapan gentel, senapan, dan senapan runduk menembak jarak jauh memakai amunisi |
| **Kerajinan** | 32 resep: senjata, armor, konsumsi, material, senjata api rakitan, dan amunisi |
| **Tempa** | Naikkan equipment terpasang sampai +10, dengan booster pelindung dan keberuntungan |
| **Toko Rupiah** | Beli kebutuhan dasar dan jual isi Tas berdasarkan kelangkaan barang |
| **Mall** | Senjata Pabrikan memakai kredit, tanpa menjual amunisi |
| **Faksi** | 5 faksi dengan misi harian, reputasi, dan pangkat |
| **Pas Zona** | 100 level hadiah jalur Gratis dan Berbayar |
| **Pet** | 4 pet bergambar yang bisa diberi nama, naik level, dan ikut bertarung |
| **Simpan Online** | Kode save unik untuk menyimpan dan memuat permainan dari server |

## Lokasi

Alun-Alun Bandung · Asia-Afrika · Gedung Sate · Pasar Baru · Stasiun Bandung ·
SPBU Pasirkaliki · Apotek Asia-Afrika · Bunker Inti Pertahanan ·
Hutan Lembang · Terminal Cicaheum

Setiap lokasi punya tingkat radiasi dan isi pencarian yang berbeda. Bunker
menyimpan perlengkapan terbaik — dan radiasi tertinggi.

## Alur Bermain

```mermaid
flowchart LR
    A["Prolog<br/>10 titik Bandung"] --> B["Jelajahi peta<br/>jalan antar lokasi"]
    B --> C["Cari barang<br/>atau Berburu"]
    C --> D["Pertarungan<br/>grid 7x7"]
    D --> E["Markas<br/>istirahat · rakit · tempa · toko"]
    E --> B
```

- **Berjalan** mengurangi lapar, haus, dan energi sesuai jarak dan waktu
- **Cari** membuka pencarian barang; **Berburu** langsung memicu pertarungan
- **Menang** memberi pengalaman, Rupiah, barang, dan bahan langka dari musuh
- **Kalah** memotong pengalaman dan menyisakan HP tipis — kabur kadang lebih bijak
- **Markas** adalah tempat memulihkan diri dan mengubah bahan jadi perlengkapan

## Ekonomi dan Perlengkapan

- **Rupiah** untuk belanja kebutuhan, menjual barang, dan biaya Tempa
- **Kredit** untuk Pas Zona Berbayar, pet, dan booster Tempa
- Senjata api rakitan dan amunisi **hanya** didapat dari Kerajinan
- Barang yang sedang terpasang dan yang sudah ditempa tidak bisa dijual,
  supaya perlengkapan terbaikmu tidak hilang karena salah ketuk

## Teknologi

| Komponen | Isi |
| :--- | :--- |
| Platform | Android, landscape 16:9 terkunci |
| Shell | Kotlin native + WebView |
| Game | HTML, CSS, JavaScript, JSON |
| Build | GitHub Actions, AGP 8.5.2, Gradle 8.7, JDK 17 |
| SDK | compileSdk / targetSdk 35, minSdk 24 |
| Server | Netlify Functions + Netlify Blobs untuk simpan online |

## Struktur Proyek

```text
zona-penyintas/
├── app/src/main/
│   ├── java/                         shell Kotlin native
│   └── assets/www/
│       ├── index.html                layar dan overlay game
│       ├── css/style.css             tampilan game
│       ├── js/game.js                seluruh logika game
│       └── images/                   peta, lokasi, item, musuh, pet, ikon
├── netlify/
│   ├── functions/                    endpoint server
│   └── lib.mjs                       logika server bersama
└── .github/workflows/                build APK otomatis
```

## Rilis Terbaru v0.3.6 — Loot Tersimpan + HUD Seragam

Hasil Cari Barang kini tersimpan di lokasi sampai diambil: tas penuh,
keluar layar, atau disergap musuh tidak lagi menghilangkan loot.
Tombol Cari diblokir selama loot sebelumnya belum diambil, Berburu
tetap boleh, dan Ambil Semua tidak bisa menggandakan barang. Waktu
mencari dipercepat jadi 6 detik dengan animasi titik berdenyut dan
sapuan cahaya. HUD Profil, Loot, Tas, dan Markas diseragamkan dengan
beranda: chip HP, Energi, Radiasi, dan Bensin berplat dengan ikon.
Keduabelas ikon item Event Natal dipotong ulang dari lembar aslinya
dengan transparansi yang benar dan diterangkan agar terbaca di Tas.

## Roadmap

- Quest dan cerita utama
- Skill dan poin atribut
- Kendaraan yang bisa dipakai
- Wilayah kedua dan boss
- Barter antar pemain

---

<div align="center">

**Zona Penyintas** — dibuat oleh **VyokerDEV**

Bertahanlah. Rakit senjatamu, tempa perlengkapanmu, dan jangan mati di zona ini.

</div>
