> CATATAN ZAV v2: bagian watermark dan resolusi 720x1280 di dokumen ini SUDAH DIGANTI oleh rules/00_OVERRIDE_ZAV_v2.md (tanpa watermark, default 1080x1920).

# Prompt Perbaikan Gerak, Cara Bicara, Motor, & Pencahayaan untuk Claude

Salin dan tempel seluruh teks di bawah ini ke Claude bersama ZIP `kacaurus_motion_and_cinematic_fix`:

```text
Baca `rules/07_motion_acting_and_framing_fixes.md` dan bandingkan langsung dengan gambar di `reference_frames/` (`03`, `04`, `05`, `06`, `08`).

Revisi proyek Remotion + Three.js ini untuk memperbaiki 4 masalah spesifik yang masih terlihat kaku di render sebelumnya:

1. CARA NAIK MOTOR & TRACKING CAMERA (Lihat `reference_frames/05` & `06`):
   - Ubah sudut kamera adegan motor dari samping datar 2D menjadi sudut **3/4 depan-samping** (`position: [1.8, 1.3, 2.4]`, miring tipis ke bawah) yang bergerak mengikuti skuter (*tracking shot*).
   - Condongkan badan Raka ke depan (`rotation.x = 0.14`) memeluk bungkusan martabak; posisikan kedua lengan memegang stang (bukan bola melayang di depan setang).
   - Tambahkan getaran suspensi halus (`Math.sin(frame * 1.1) * 0.015`) pada skuter + putar roda (`wheel.rotation.z -= 0.35`) di tiap frame.
   - Hapus segitiga putih kaku pada sorot lampu depan; ganti dengan sorot `SpotLight` lembut + cahaya kuning hangat di lantai aspal.

2. CARA BICARA, EKSPRESI, & HILANGKAN BERCAK DAHI (Lihat `reference_frames/03` & `04`):
   - Hilangkan bercak terang di tengah dahi Raka dan Kak Sari: ubah `HeadMesh` menjadi `MeshBasicMaterial` (atau `MeshToonMaterial` dengan `gradientMap` 2-step datar tanpa highlight tengah) dan kurangi segmen lengkungan dahi agar shading wajah merata.
   - Percepat *lip-sync*: ganti bentuk mulut setiap **2–3 frame** selama kata diucapkan (bergantian antara `closed`, `open_small`, dan `open_wide`), jangan tertahan di satu bentuk `O`.
   - Tambahkan **akting tubuh saat bicara**: saat karakter berdialog, putar `HeadGroup` halus (`±0.06 rad`) dan pantulkan `PelvisGroup` (`±0.012 m`) mengikuti ritme kalimat, serta ubah alis (`angry` saat Kak Sari menyuruh berangkat, `sad` saat Raka cemas jam 10 malam).

3. FRAMING & PENCAHAYAAN DAPUR (Lihat `reference_frames/03` & `04`):
   - Adegan Pembuka (`00:00`): miringkan kamera *high-angle* (`25 derajat` dari atas) menyorot uang dan catatan seperti `reference_frames/01`.
   - Dialog Dapur: gunakan sudut **Over-the-Shoulder** (letakkan bahu lawan bicara agak blur di tepi bawah-kiri/kanan foreground).
   - Tambahkan **Jendela Dapur Bercahaya Hangat** (`#FFF1B8` dengan kisi-kisi kotak) di dinding belakang, dan pasang *Rim Light* kuning hangat dari arah jendela tersebut.

4. DETAIL POS RONDA & HAPUS BALOK HITAM (Lihat `reference_frames/08`):
   - Hapus balok hitam besar yang melintas menutupi kamera di awal adegan pos ronda (`00:09`). Jika ingin ada kendaraan lewat, buat mobil box merah sederhana (`DAMKAR` / mobil kota) melintas jauh di jalan raya depan halte tanpa menutupi pos ronda.
   - Tambahkan papan nama biru tua bertuliskan `POS RONDA` di atap pos ronda dan garis horizontal *rolling shutter* di dinding ruko belakang.

Setelah selesai, render 3 still uji (close-up dapur over-the-shoulder, motor sudut 3/4 hujan, dan pos ronda malam) lalu langsung render MP4 final `720x1280`.
```
