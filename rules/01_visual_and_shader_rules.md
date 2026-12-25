# Aturan 01: Visual, Shader, Kamera, Pencahayaan (watermark dinonaktifkan)

Referensi visual: `reference_frames/01_props_uang_dan_catatan_00m01s.png`, `02_karakter_raka_closeup_00m05s.png`, `03_dapur_wide_shot_00m08s.png`, `05_hujan_motor_dan_ponco_00m25s.png`, `06_halte_wide_hujan_00m28s.png`.

## 1. Spesifikasi Kanvas & Render
- **Rasio Aspek:** `9:16` (Vertikal untuk TikTok / Reels / Shorts).
- **Resolusi Produksi:** `1080 x 1920` px (video referensi memakai `576 x 1024` px).
- **Frame Rate:** `30 fps` konstan.
- **Durasi Target:** `60 - 105 detik` (1.800 - 3.150 frame).

## 2. Palet Warna Utama (Style Pastel-Hangat & Malam Hujan)
- **Kulit Karakter:** `#E5B084` (base), `#C88D63` (shadow), `#F27D72` (blush pipi, opacity ~55%).
- **Rambut Hitam Karakter:** `#2B2A2F` (base), `#45434A` (highlight sudut).
- **Pakaian Karakter:**
  - Hoodie Raka: `#C4C6CA` (abu-abu lembut) + tali/aksen merah `#D9423A`.
  - Hijab Kak Sari: `#DFB4C4` (pink pastel lembut) + dalaman/baju `#8F889E`.
  - Jas Hujan Ponco: `#E8B838` (kuning hangat).
  - Baju Karakter Misterius: `#1F222B` (hitam keabu-abuan).
- **Lingkungan Dalam Ruangan (Dapur):**
  - Dinding & lemari: `#EFECE6` / `#D6D1C7` (krem hangat).
  - Taplak meja kotak-kotak: `#D8DEC9` & `#9FB191` (hijau sage pastel).
  - Cahaya jendela: `#FFF1B8` (sinar matahari hangat dari sisi belakang/samping).
- **Lingkungan Luar Ruangan (Hujan Malam):**
  - Langit & kabut malam: `#3D4566` hingga `#23283D` (biru-ungu redup).
  - Aspal basah: `#2E3344` dengan marka kuning `#E8C24A` dan putih `#D8DCE6`.
  - Tetesan hujan: `#DDE6F5` (garis miring tipis, opacity `0.45 - 0.7`).

## 3. Aturan Material & Toon Shader (Three.js / R3F)
Jangan gunakan material PBR realistis (`MeshStandardMaterial` standar). Gunakan gaya **Non-Photorealistic Rendering (NPR)**:
1. **Material Utama:** Gunakan `MeshToonMaterial` dengan `gradientMap` berukuran `3x1` atau `4x1` piksel (NearestFilter) agar bayangan terpotong tegas (*hard cel-shading*) tapi tidak terlalu kontras.
2. **Garis Tepi (*Outline*):**
   - Wajib ada *outline* tipis di sekeliling karakter dan properti utama.
   - Implementasi: Teknik **Inverted Hull** (mesh duplikat dengan `side: THREE.BackSide`, skala `1.015 - 1.025`, material `MeshBasicMaterial`) atau *post-processing* Edge Detection.
   - Warna outline: **Cokelat gelap / abu-abu tua (`#3B2F2F` atau `#2A2A32`)**, JANGAN memakai hitam pekat `#000000` kecuali untuk adegan malam gelap.
3. **Tanpa Tekstur Foto Realistis:** Semua permukaan memakai warna solid, pola geometris bersih (kotak-kotak taplak, garis ubin), atau ilustrasi vektor yang di-bake ke tekstur.

## 4. Pencahayaan & Kamera
- **Lighting Rig:**
  - `AmbientLight` intensitas tinggi (`0.65 - 0.75`) warna hangat `#FFF8EE` (dalam ruang) atau biru lembut `#B8C6E8` (luar ruang malam).
  - `DirectionalLight` utama dengan `castShadow = true` (sudut 45 derajat) untuk membentuk batas *cel-shading* yang jelas.
  - `HemisphereLight` lembut untuk mencegah bayangan menjadi hitam pekat.
- **Kamera & Framing:**
  - **Focal Length / FOV:** Gunakan FOV sempit (`28 - 38 derajat`) agar tampak seperti lensa telefoto/miniatur dan mengurangi distorsi perspektif.
  - **Depth of Field (DoF):** Aktifkan bokeh/blur lembut pada latar belakang saat *close-up* wajah atau properti meja (seperti toples kerupuk/uang di foreground).
  - **Aturan Potong (Shot Variety):** Jangan menahan satu sudut kamera lebih dari `3 - 4 detik`. Lakukan *hard cut* antara *Close-up*, *Over-the-Shoulder*, *Medium Shot*, dan *Wide Establishing Shot*.

## 5. Watermark (DINONAKTIFKAN)
Watermark `Tes Niru Animasi Kacaurus` sudah dihapus (lihat `rules/00_OVERRIDE_ZAV_v2.md`). Default: tanpa watermark. Hanya tampilkan watermark bila pengguna memberi teksnya sendiri.
