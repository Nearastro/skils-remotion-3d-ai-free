# Aturan 06: Properti Lokal, Lingkungan, Efek Hujan, Rim Light, & Micro-Motion

Referensi visual: `reference_frames/01_props_uang_dan_catatan_00m01s.png`, `03_dapur_wide_shot_00m08s.png`, `05_hujan_motor_dan_ponco_00m25s.png`, `06_halte_wide_hujan_00m28s.png`, `08_halte_damkar_lewat_00m40s.png`, `13_two_shot_meja_makan_01m30s.png`.

Dokumen ini melengkapi aturan geometri properti, detail pencahayaan atmosfer, sistem partikel hujan, serta *micro-motion* agar agent *coding* (seperti Antigravity) dapat membangun seluruh adegan 3D secara otonom.

---

## 1. Spesifikasi Geometri Lingkungan & Properti 3D

Semua ukuran menggunakan satuan meter Three.js (dengan tinggi karakter berdiri ≈ `1.45 m`, tinggi duduk di kursi ≈ `1.05 m`).

### A. Lingkungan Dapur / Ruang Makan (`kitchen_indoor`)
- **Meja Makan & Taplak:**
  - Dimensi meja: `1.6 x 0.75 x 0.9 m`.
  - Taplak kotak-kotak hijau sage (`#D8DEC9` & `#9FB191`) dibuat dengan `CanvasTexture` pola grid tajam (`RepeatWrapping`), menggantung sedikit di tepi meja (`0.08 m`).
- **Toples Kerupuk Tutup Merah:**
  - Badan: Silinder kaca semi-transparan (`MeshPhysicalMaterial` atau `MeshToonMaterial` dengan `transparent: true, opacity: 0.45`, warna `#E8F0F2`), tinggi `0.24 m`, radius `0.09 m`.
  - Isi: 4–6 potongan kerupuk warna krem (`#F3E5AB`) di bagian bawah.
  - Tutup: Silinder pendek merah (`#D9423A`) dengan *outline* tipis.
- **Keranjang HP Anyaman (`13_two_shot_meja_makan_01m30s.png`):**
  - Mangkuk kerucut terpotong warna cokelat anyaman (`#A67B5B`), tinggi `0.11 m`, berisi 3–4 balok pipih ponsel (`0.07 x 0.14 x 0.01 m`) dengan pinggiran warna berbeda (merah, biru, pink).
- **Bungkus Seblak Plastik:**
  - Kantong bening menggelembung (`SphereGeometry` yang dipipihkan di bawah, `opacity: 0.38`), berisi massa kuah merah-oranye (`#B83B2A`) dan kubus-kubus kecil warna krem/hijau (kerupuk & daun bawang), diikat karet gelang merah di leher plastik.
- **Uang Rp 100.000 & Kertas Catatan (`01_props_uang_dan_catatan_00m01s.png`):**
  - Bidang datar tipis (`0.16 x 0.075 m`) memakai tekstur vektor merah `#D64545` dengan teks `100.000` dan `RUPIAH` putih; ditumpuk miring (`rotation.z` berbeda 5–10 derajat) di atas taplak meja.
- **Latar Dapur:**
  - *Countertop* dapur di belakang (`z = -1.8 m`) lengkap dengan *rice cooker* putih-silver, kompor gas 2 tungku sederhana, lemari gantung krem, dan jendela berkisi di sisi kanan/belakang.

### B. Lingkungan Jalan & Halte Malam Hujan (`bus_stop_night`)
- **Halte Bus (`06_halte_wide_hujan_00m28s.png`, `08_halte_damkar_lewat_00m40s.png`):**
  - Struktur besi kotak abu-abu (`#8E94A0`) ukuran `3.8 x 2.3 x 1.4 m`, atap datar tipis, papan nama biru tua `#2B3E63` bertuliskan `PASAR` atau `HALTE` warna putih.
  - Bangku halte: 2–3 bilah besi panjang horisontal (`#B0B6C2`) di ketinggian `0.45 m`.
  - Latar belakang: Ruko dengan *rolling shutter* bergaris horizontal warna abu-krem redup.
- **Jalan Aspal:**
  - Aspal gelap `#2E3344`, garis putus-putus putih di tengah, dan dua garis kuning solid `#E8C24A` di tepi trotoar.
- **Skuter / Motor (`05_hujan_motor_dan_ponco_00m25s.png`):**
  - Gaya skuter klasik (*vespa-like*): bodi membulat merah `#C93B3B`, jok hitam, lampu depan bundar menyala kuning hangat `#FFF2B2`, plat nomor hitam kecil di depan bertuliskan `B 4217 RK`.
- **Truk Pemadam Kebakaran (`08_halte_damkar_lewat_00m40s.png`):**
  - Boks persegi panjang besar (`5.5 x 2.4 x 2.0 m`) warna merah `#D63636` dengan garis putih horizontal, tulisan besar `DAMKAR KOTA` dan angka `07`, serta lampu strobo kecil biru/merah di atap kabin.

---

## 2. Parameter Efek Hujan 3D & Pencahayaan Tambahan

### A. Sistem Partikel Hujan (`RainSystem`)
Gunakan `InstancedMesh` (250–400 instance) dengan geometri garis tipis (`CylinderGeometry` atau `PlaneGeometry` ukuran `0.008 x 0.85 m`) agar ringan saat dirender di WebGL:
- **Kemiringan:** Putar grup hujan sekitar `10 - 14 derajat` pada sumbu Z (`rotation.z = 0.2`) untuk efek angin ringan.
- **Kecepatan Jatuh:** Turun secara deterministik berdasarkan `frame` (`y = initialY - ((frame * 0.45 + offset) % 8)`), sehingga konsisten tiap kali di-scrub atau dirender Remotion.
- **Material:** `MeshBasicMaterial`, warna `#DDE6F5`, `transparent: true`, `opacity: 0.5`.
- **Percikan di Tanah/Atap:** Tambahkan 15–20 cincin kecil (`RingGeometry`) di permukaan aspal dan atap halte yang membesar (`scale: 0.2 -> 1.0`) lalu menghilang (`opacity: 0.6 -> 0`) dalam siklus `10 frame`.

### B. Pencahayaan Tambahan (Rim Light & Practical Lights)
- **Indoor Rim Light (Dapur):** Tambahkan `SpotLight` atau `DirectionalLight` kedua dari arah jendela belakang (warna `#FFF1B8`, intensitas `0.85`) untuk memberi garis cahaya hangat di pinggir bahu, hijab, atau rambut karakter.
- **Outdoor Practical Lights (Halte Malam):**
  - Pasang `PointLight` warna kuning hangat (`#FFD470`, jarak `5 m`, intensitas `1.2`) tepat di bawah atap halte agar area bangku terang kontras dengan jalanan malam yang gelap (`#23283D`).
  - Tambahkan lampu sorot lembut dari lampu motor/truk saat melintas.
- **Contact Shadow:** Letakkan bidang oval gelap sangat lembut (`opacity: 0.25`, blur radial) tepat di bawah kaki, meja, dan ban kendaraan agar objek terlihat menapak dan tidak melayang.

---

## 3. Aturan Micro-Motion, Transisi, & SFX Cue

### A. Micro-Motion Kamera & Karakter
- **Camera Shake Halus:** Saat kendaraan besar lewat (misal truk Damkar) atau momen kaget, tambahkan offset acak deterministik (`Math.sin(frame * 1.7) * 0.012`) pada `camera.position.x/y` selama `20 - 30 frame`.
- **Hand/Prop Bounce:** Saat karakter meletakkan HP atau uang di meja, gunakan `spring({ frame, fps: 30, config: { damping: 12, stiffness: 180 } })` dengan sedikit *overshoot* agar terasa kenyal seperti mainan.
- **UI Pop-In:** Layar notifikasi WhatsApp dan *speaker badge* subtitle muncul dengan animasi skala `0.92 -> 1.0` dan `opacity: 0 -> 1` selama `5 frame`.

### B. Daftar Cue Audio Standar (`SFX Cue Sheet`)
Pastikan *timeline* audio menyertakan penanda (*cue*) berikut agar animasi dan suara menyatu:
1. `sfx_paper_rustle`: Saat adegan *close-up* uang/catatan atau membungkus makanan.
2. `sfx_phone_vibrate` / `sfx_ringtone`: Tepat 3 frame sebelum UI Panggilan Masuk muncul.
3. `sfx_notif_ding`: Tepat pada frame munculnya banner notifikasi `MAMAH` di *lock screen*.
4. `sfx_rain_loop`: Terus aktif di seluruh adegan luar ruang (`-16 dB`, turun ke `-22 dB` saat narator bicara).
5. `sfx_vehicle_pass`: Efek Doppler (*volume fade-in -> peak -> fade-out*) sinkron dengan posisi X truk Damkar atau skuter melewati kamera.
6. `sfx_pen_scribble`: Aktif selama durasi animasi SVG garis turus di adegan catatan kertas.
