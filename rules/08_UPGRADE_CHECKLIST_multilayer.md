# Upgrade Checklist: Perbaikan Visual & Multi-Layer Compositing

Gunakan daftar periksa ini untuk memperbaiki perbedaan utama dari hasil render pertama (`1000021878.mp4`) menuju tampilan yang mendekati `@kacaurus`:

## 1. Perbaikan Geometri Karakter (Tanpa Blender)
- **Hijab Kak Sari:** Jangan gunakan `BoxGeometry` atau *frame* kotak di sekitar wajah. Gunakan `LatheGeometry` (profil kubah melebar ke bahu) dengan sisi depan dipotong/dipipihkan sedikit untuk `FacePlane`.
- **Hoodie Raka:** Tambahkan `TorusGeometry` tipis melingkari leher sebagai lipatan kerah tudung + 2 silinder tipis merah (`#D9423A`) di dada sebagai tali hoodie.
- **Bungkus Martabak:** Hapus *cone/sphere* transparan yang terlihat seperti *artifact* kaca di atas meja. Cukup gunakan boks karton martabak dengan ikatan pita/karet merah atau kantong plastik low-poly tanpa refleksi keras.

## 2. Pencahayaan & Efek SLR (*Depth of Field*)
- **Indoor Dapur:**
  - `AmbientLight`: intensitas `0.35`, warna `#FFF5E4`.
  - `DirectionalLight` (Key Light): intensitas `1.1`, posisi `[3, 5, 4]`, `castShadow = true`, `shadow.mapSize = [2048, 2048]`.
  - `DirectionalLight` (Rim Light Jendela): intensitas `0.9`, warna `#FFE8A3`, posisi `[-3, 3, -4]` untuk memunculkan garis cahaya hangat di pinggir hijab & rambut.
- **Outdoor Pos Ronda Malam:**
  - Gunakan `PointLight` warna kuning hangat `#FFD470` (`decay={2}`, `distance={6}`) di bawah atap pos ronda (hindari `SpotLight` dengan `penumbra={0}` yang membuat lingkaran hijau tajam).
- **Efek SLR Bokeh:**
  - Gunakan `@react-three/postprocessing` (`<EffectComposer><DepthOfField focusDistance={0.02} focalLength={0.035} bokehScale={3.5} /></EffectComposer>`).
  - *Fallback jika headless WebGL bermasalah dengan DepthOfField:* Pisahkan latar belakang (dinding dapur/ruko) ke layer/render terpisah atau beri CSS `backdrop-filter: blur(4px)` tipis pada lapisan latar di belakang karakter utama.

## 3. Tekstur & Detail Latar
- **Uang & Catatan Pembuka:** Pastikan ukuran bidang tidak terpotong batas kanan/kiri layar; atur jarak kamera agar seluruh tulisan `100.000 RUPIAH` dan kertas `Martabak Telor. Pesanan semalam.` terbaca utuh.
- **Asap Kopi:** Ganti lingkaran-lingkaran abu flat dengan 2–3 kurva sinus SVG/Tube tipis transparan (`opacity: 0.25`) yang bergelombang naik perlahan.
- **Latar Malam:** Tambahkan ruko dengan garis *rolling shutter* horizontal, trotoar berubin, dan marka jalan kuning solid agar latar tidak kosong.

## 4. Layer 2D Tangan Menulis & Audio
- Gunakan `assets/hand_pen.svg` yang digerakkan koordinatnya mengikuti ujung animasi `strokeDashoffset` garis turus pada kertas `PESANAN POS RONDA`.
- Pertahankan `Easing.bezier(0.25, 1, 0.5, 1)` pada perpindahan posisi kamera.
