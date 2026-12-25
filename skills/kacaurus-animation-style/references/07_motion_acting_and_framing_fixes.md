# Aturan 07: Perbaikan Gerak Motor, Akting Bicara, & Framing Sinematik

## 1. Perbaikan Adegan Naik Motor (`reference_frames/05` & `06`)
- **Sudut Kamera:** Jangan gunakan kamera ortografik/samping datar (`[0, 1, 5]`). Gunakan kamera `PerspectiveCamera` (`fov: 32`) di sudut 3/4 depan-samping:
  - Posisi kamera relatif terhadap skuter: `[scooterX + 1.6, 1.35, 2.3]`
  - Target `lookAt`: `[scooterX + 0.1, 0.95, 0]`
- **Postur Pengendara & Tangan:**
  - Condongkan `TorsoGroup` ke depan (`rotation.x = 0.14` rad).
  - Putar `LeftShoulderPivot` dan `RightShoulderPivot` ke depan menuju posisi stang (`[0.45, 0.95, ±0.22]`), sehingga bola tangan menempel tepat pada pegangan stang.
- **Gerak Mekanis:**
  - Putar kedua roda: `rotation.z -= 0.35` per *frame*.
  - Tambahkan getaran jalan: `bodyGroup.position.y = Math.sin(frame * 1.15) * 0.015`.
  - Hapus kerucut segitiga putih statis di depan lampu motor; gunakan `PointLight` kecil (`#FFF2B2`, jarak `3.5 m`) di depan lampu motor.

## 2. Perbaikan Cara Bicara, Ekspresi, & Bercak Dahi (`reference_frames/03` & `04`)
- **Hilangkan Bercak Terang di Dahi:**
  - Pada `HeadMesh`, gunakan material `MeshToonMaterial` dengan `gradientMap` 2-step lembut (`[215, 255]`) tanpa `MeshPhongMaterial` atau *specular highlight*, sehingga kulit wajah berwarna rata hangat tanpa pantulan bulat di tengah dahi.
- **Lip-Sync Cepat & Natural:**
  - Selama kata aktif (`frame >= word.startFrame && frame <= word.endFrame`), ubah bentuk mulut setiap `2 - 3 frame` berdasarkan hash/indeks *frame* (`['open_wide', 'open_small', 'open_wide', 'closed']`), dan langsung kunci ke `closed` saat jeda antar kata.
- **Akting Kepala & Bahu Saat Berdialog:**
  - Saat `isSpeaking === true`, tambahkan anggukan dan kemiringan halus:
    - `headGroup.rotation.x = Math.sin(frame * 0.45) * 0.05`
    - `headGroup.rotation.z = Math.sin(frame * 0.22) * 0.04`
    - `pelvisGroup.position.y = Math.abs(Math.sin(frame * 0.45)) * 0.012`

## 3. Framing Kamera Dapur & Jendela Hangat (`reference_frames/03` & `04`)
- **High-Angle Pembuka (`00:00`):** Posisikan kamera di `[0.15, 1.85, 1.25]` menghadap ke bawah (`lookAt: [0, 0.78, 0]`) dengan `rotation.z = -0.12` agar uang dan catatan tampak dinamis.
- **Over-the-Shoulder Shot:** Saat Raka berbicara ke Kak Sari, letakkan punggung/bahu Kak Sari di `[-0.55, 0.85, 0.95]` (agak blur di foreground kiri bawah) sementara kamera fokus ke Raka di `[0, 1.1, 0]`.
- **Jendela Dapur:** Pasang bidang jendela di dinding belakang (`z = -2.2`) dengan bingkai kisi-kisi putih dan emisi cahaya kuning hangat (`#FFF1B8`) + `DirectionalLight` *rim light* dari posisi jendela mengarah ke kamera.

## 4. Perbaikan Pos Ronda & Kendaraan Lewat (`reference_frames/08`)
- Hapus objek balok hitam besar yang melintas menutupi layar di detik `00:09`.
- Tambahkan papan tanda biru tua (`#2B3E63`) bertuliskan `POS RONDA` di bagian depan atap halte.
- Tambahkan garis-garis *rolling shutter* horizontal (`#9E988E`, jarak tiap `0.12 m`) pada dinding ruko di belakang pos ronda.
