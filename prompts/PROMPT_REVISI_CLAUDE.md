> CATATAN ZAV v2: bagian watermark dan resolusi 720x1280 di dokumen ini SUDAH DIGANTI oleh rules/00_OVERRIDE_ZAV_v2.md (tanpa watermark, default 1080x1920).

# Prompt Revisi & Upgrade Visual untuk Claude

Salin dan tempel seluruh prompt di bawah ini ke Claude bersama ZIP `kacaurus_claude_upgrade_pack.zip`:

```text
Gunakan skill `kacaurus-animation-style` dan baca seluruh isi paket `kacaurus_claude_upgrade_pack` (`rules/UPGRADE_CHECKLIST.md`, `assets/hand_pen.svg`, dan `reference_frames/`).

Tugasmu sekarang adalah **MEREVISI dan MENG-UPGRADE** proyek Remotion + Three.js (`720x1280`, `30fps`) menggunakan arsitektur **Multi-Layer Compositing** agar visual, pencahayaan, efek lensa SLR, dan detailnya jauh lebih mendekati video referensi asli.

1. PASANG LIBRARY / SKILL YANG DIBUTUHKAN:
   - Instal `@react-three/postprocessing` dan `postprocessing` (atau jika headless Chromium WebGL membatasi EffectComposer, gunakan fallback CSS/Canvas depth-layer blur yang stabil saat render).
   - Pastikan audio `cerita_baru_kacaurus.wav` dan `episodeScript.json` tetap terhubung sinkron.

2. TERAPKAN ARSITEKTUR 4 LAYER:
   - **Layer 1 (3D World & Improved Geometry):**
     - Ganti hijab kotak kaku pada Kak Sari menjadi siluet selubung kain halus yang menyatu ke bahu dan dada menggunakan `LatheGeometry` + `SphereGeometry` lembut.
     - Tambahkan tudung belakang, kerah, dan tali hoodie merah pada Raka; buat tudung ponco kuning memeluk kepala dengan lembut.
     - Hapus mesh kerucut transparan aneh di sekitar bungkus martabak dan perbaiki posisi uang 100.000 + catatan awal agar masuk penuh di tengah frame tanpa terpotong.
     - Ikat (parent) objek HP dan payung lipat ke socket tangan karakter agar ikut bergerak dan tidak melayang.
     - Tambahkan detail latar dapur (toples kaca isi kerupuk, rice cooker, jam dinding, jendela berkisi) dan latar malam pos ronda (ruko ber-rolling shutter, trotoar berubin, marka jalan kuning, serta siluet kendaraan lewat).
   - **Layer 2 (Lighting, Rim Light, & Efek SLR Bokeh):**
     - Turunkan `AmbientLight` ke `0.35`, aktifkan `castShadow` (`mapSize: 2048`) pada `DirectionalLight`, dan tambahkan *contact shadow* lembut di bawah kaki/meja/ban motor.
     - Tambahkan *rim light* hangat (`#FFF1B8`) dari arah jendela dapur, dan perhalus `PointLight` di atap pos ronda agar tidak membentuk lingkaran hijau tajam.
     - Aktifkan efek SLR Bokeh (`<DepthOfField />` dari `@react-three/postprocessing`, atau separasi layer foreground-background blur) pada shot *close-up* sehingga latar belakang blur lembut.
   - **Layer 3 (Atmosphere, FX, & 2D Hand Overlay):**
     - Ganti asap kopi lingkaran flat menjadi kurva asap tipis bergelombang dengan opacity lembut.
     - Gunakan `assets/hand_pen.svg` pada adegan catatan akhir `PESANAN POS RONDA` agar tangan benar-benar terlihat menggambar garis turus 4 hari (bukan ikon pensil vektor kecil).
     - Terapkan `Easing.bezier(0.25, 1, 0.5, 1)` untuk *slow push-in* kamera di setiap shot dan *micro-shake* tipis saat momen tegang/kendaraan lewat.
   - **Layer 4 (UI Tajam, Subtitle, Watermark 10%, & End Card):**
     - Pertahankan UI HP (panggilan masuk `Kak Sari`, lock screen `MAMAH` `21.45`, chat WA `Pelanggan`), subtitle TikTok dengan badge `RAKA` & `KAK SARI`, end card `TAMAT · SERI 01 · PESANAN POS RONDA`, serta **watermark `"Tes Niru Animasi Kacaurus"` (`opacity: 0.10`)**.
     - Tambahkan suara ambience hujan & SFX transisi halus (atau *audio ducking* ringan) jika tersedia.

LANGKAH EKSEKUSI:
1. Terapkan semua revisi kode di atas.
2. Render 4 *still frame* uji (`npx remotion still`) untuk adegan: (a) close-up uang & catatan awal, (b) close-up Raka & Kak Sari di dapur dengan efek SLR/rim light, (c) adegan pos ronda hujan malam, dan (d) adegan catatan tangan akhir.
3. Tampilkan 4 *still* uji tersebut untuk dicek terlebih dahulu, lalu render MP4 final `720x1280` dengan audio asli.
```
