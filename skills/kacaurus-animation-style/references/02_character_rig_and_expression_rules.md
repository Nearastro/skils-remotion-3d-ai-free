# Aturan 02: Desain Karakter, Hierarki Rigging 3D, & Ekspresi Wajah 2D

Referensi visual: `reference_frames/02_karakter_raka_closeup_00m05s.png`, `04_karakter_kak_sari_hijab_00m11s.png`, `11_karakter_misterius_payung_01m12s.png`, `13_two_shot_meja_makan_01m30s.png`.

## 1. Proporsi Karakter (*Blocky-Toy Aesthetic*)
Karakter mengadopsi gaya figur mainan minimalis (*stylized blocky miniature*) dengan perbandingan kepala-ke-badan sekitar **1 : 1.3** (kepala besar, ekspresif).
- **Kepala (`Head`):** Kubus membulat (*RoundedBox*) dengan rasio Lebar : Tinggi : Tebal = `1.0 : 0.95 : 0.9`. Bagian dagu sedikit lebih membulat dan sisi depan wajah relatif datar agar stiker ekspresi 2D menempel rata.
- **Rambut / Hijab (`Hair` / `Hijab`):**
  - *Raka:* Blok-blok rambut keriting/kotak membulat yang menumpuk di bagian atas dan poni depan.
  - *Kak Sari:* Selubung hijab menyatu dari atas kepala menutupi bahu dan dada dengan lubang oval di bagian wajah, memiliki lipatan geometris lembut di leher.
- **Badan (`Torso`):** Silinder/kapsul pipih membulat, sedikit lebih sempit dari lebar kepala. Untuk adegan hujan, tambahkan mesh kerucut/kubah membulat sebagai jas hujan ponco (`Poncho`).
- **Lengan & Tangan (`Arm` & `Hand`):** Lengan berbentuk tabung membulat; telapak tangan berbentuk oval/capit sederhana tanpa jari-jari terpisah (kecuali saat memegang benda tipis seperti HP atau payung, benda ditempelkan ke *socket* tangan).

## 2. Hierarki Rigging di Three.js / React Three Fiber
Setiap karakter dibungkus dalam struktur `<group>` bersarang agar mudah dianimasikan lewat kode (`rotation` dan `position` berbasis `useCurrentFrame()`):

```text
CharacterRoot (position: [x, y, z], rotation.y: arah hadap)
├── PelvisGroup (untuk gerakan memantul/bobbing saat jalan atau bicara)
│   ├── TorsoMesh
│   ├── NeckPivot (position: [0, torsoHeight, 0])
│   │   └── HeadGroup (rotation.x/y/z: menoleh, mengangguk, miring)
│   │       ├── HeadMesh
│   │       ├── HairOrHijabMesh
│   │       └── FacePlane (position: [0, 0, headDepth/2 + 0.005] -> menampung SVG/Canvas ekspresi 2D)
│   ├── LeftShoulderPivot
│   │   └── LeftArmGroup -> LeftHandSocket (untuk pegang HP/payung/makanan)
│   └── RightShoulderPivot
│       └── RightArmGroup -> RightHandSocket
└── LegsGroup (LeftLegPivot, RightLegPivot - terlihat saat berdiri/jalan/duduk di bangku)
```

## 3. Sistem Ekspresi Wajah 2D (Face Plane)
Wajah tidak dimodelkan dengan geometri 3D, melainkan menggunakan **bidang 2D transparan** (`PlaneGeometry` dengan `CanvasTexture` atau HTML/SVG yang dirender ke tekstur) tepat di depan wajah:
- **Mata (5 State Wajib):**
  1. `normal`: Oval vertikal hitam dengan 1 titik highlight putih di kanan atas.
  2. `half_lid` (lelah/datar/curiga): Bagian atas oval terpotong garis kelopak horizontal.
  3. `closed` (berkedip / tenang): Garis lengkung ke bawah atau garis lurus.
  4. `wide` (kaget): Oval sedikit lebih besar dengan highlight lebih jelas.
  5. `look_side` (melirik): Pupil putih/hitam digeser ke kiri atau kanan.
- **Alis (4 State Wajib):** `neutral` (lurus sedikit melengkung), `angry` (menukik ke tengah), `sad` (naik ke tengah), `raised` (terangkat saat bertanya).
- **Pipi Merona (`Blush`):** Selalu aktif! Dua oval horizontal miring warna `#F27D72` di bawah mata kiri dan kanan.
- **Mulut (`Mouth` - untuk Lip-Sync):**
  - `closed` (garis pendek datar atau sedikit melengkung).
  - `open_small` (oval kecil / huruf 'o', 'u').
  - `open_wide` (setengah lingkaran/oval besar dengan warna lidah merah muda `#E07A7A` di bagian bawah, untuk huruf 'a', 'e').
  - `smirk` / `frown` (garis miring atau melengkung ke bawah saat kesal).

## 4. Aturan Animasi Prosedural (*Motion Rules*)
- **Kedipan Otomatis:** Karakter wajib berkedip setiap `2.5 - 4.0 detik` sekali (durasi kedip hanya `4 - 5 frame` pada 30fps).
- **Idle Breathing & Talking Bob:** Saat karakter sedang berdialog, tambahkan skala/posisi vertikal sangat halus (`Math.sin(frame * 0.4) * 0.015`) pada `PelvisGroup` dan sedikit anggukan pada `HeadGroup`.
- **Easing:** Gunakan `Easing.bezier(0.25, 1, 0.5, 1)` atau `spring({ damping: 14, stiffness: 120 })` di Remotion untuk gerakan menoleh atau mengangkat tangan agar tidak terasa kaku seperti robot.
- **Sinkronisasi Mulut (Lip-Sync):** Baca *word timestamps* dari file JSON Whisper. Selama rentang waktu sebuah kata diucapkan, ganti bentuk mulut bergantian antara `open_small` dan `open_wide` setiap `3 - 4 frame`, lalu kembali ke `closed` saat jeda antar kalimat.
