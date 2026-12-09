# Zona Penyintas

Game Android survival ala Day R, nuansa Indonesia, dunia Bandung pasca-kiamat.
100% rasa + sistem Day R, 0% copy aset Day R. Dunia, peta, nama, dan cerita tetap Extinct Survival (Bandung).

- Package: `com.zonapenyintas`
- Versi: 0.1.0 (versionCode 1)
- Orientasi: landscape 16:9 terkunci
- Stack: Kotlin native + game HTML/CSS/JS di WebView (pola ExtinctDead)
- Build: GitHub Actions, AGP 8.5.2, Gradle 8.7, JDK 17, compileSdk/targetSdk 35, minSdk 24

## Fase 1 — Skeleton (v0.1.0)

- WebView + loading peta kertas Bandung + menu utama 2 kolom ala Day R
- Kiri: Pengaturan (bahasa, SFX, musik, server)
- Kanan: Lanjutkan / Permainan Baru / Profil / Otorisasi
- Save lokal (localStorage), belum ada cloud save / map / combat

## Build

Workflow ada di file `build-apk.yml` di root repo. API GitHub tidak bisa
menulis folder `.github/workflows/`, jadi dari Termux:

```fish
cd ~/zona-penyintas
cp build-apk.yml .github/workflows/build-apk.yml
git add .github/workflows/build-apk.yml
git commit -m "Update v0.1.0 : tambah workflow build"
git push origin main
```

APK + AAB ada di Artifacts halaman run GitHub (bukan di daftar file repo).

## Fase berikutnya

- Fase 2: map kecil Bandung (5-7 POI) + jalan kaki antar lokasi
- Fase 3: loot + timer 15 detik + radiasi/bensin
- Fase 4: combat grid turn-based
- Fase 5: camp + pet
- Fase 6: polish + Play Store

Plan lengkap: `~/workspace/dayr-analisis/PLAN-DIFF-DayR-vs-ES.md`
