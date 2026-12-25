# Pelajaran dari Episode 01 (jangan ulangi kesalahan ini)

## Lingkungan (sandbox cloud)
- Chromium Playwright ada di `/opt/pw-browsers/chromium-*/chrome-linux64/chrome`. Render dengan `chromiumOptions:{gl:'swangle'}` (WebGL software). Tools di `project_template/tools/` sudah mendeteksi path ini otomatis (atau set `CHROME_PATH`).
- Jaringan di-allowlist: npm/pip/GitHub biasanya jalan; **huggingface.co dan openaipublic (model Whisper) sering diblokir**, jadi `whisper` biasanya gagal mengunduh model. Coba dulu; bila gagal pakai jalur cadangan `tools/align.py` (segmentasi energi audio + DP menyelaraskan baris naskah ke segmen suara). Timing kata dari jalur ini **estimasi (±0,2 dtk)** — katakan itu ke pengguna.
- Versi terkunci: `three@0.169.0`, `@types/three@0.169.0`, `@react-three/postprocessing@2.16.2`, `postprocessing@6.36.0`, `@react-three/fiber@8`, `@react-three/drei@9`, react 18, Remotion 4.0.x. `npm install --legacy-peer-deps`. three yang lebih baru memecahkan postprocessing (`WebGLMultipleRenderTargets`).
- Hanya 2 CPU: render 99 dtk video ≈ 18–26 menit. Jalankan di background (`nohup`) dan pantau `out/progress.txt`; jangan satu perintah foreground >10 menit.

## Render
- **`concurrency: 1` wajib.** Concurrency 2 menghasilkan frame acak yang rusak (tampilan ubin berulang vertikal). Deteksi: bandingkan lonjakan beda antar-frame (frame skala 72x128); lonjakan besar hanya boleh di pergantian shot / flash.
- **Jangan pakai `backdrop-filter`** (menghasilkan frame rusak saat render headless). Pakai `filter` pada wrapper scene.
- `EffectComposer multisampling={0}` + `DepthOfField` jalan di headless, tetapi hasilnya halus/sulit terlihat. Bokeh yang terlihat dibuat dengan layer 2D: salinan scene di-blur `blur(4px)` di bawah, salinan tajam di atas dengan `mask-image` radial (lihat `Episode.tsx`, `SceneView`).
- Grading warna lewat overlay CSS di atas canvas: dapur `soft-light` hangat + vignette cokelat tipis; malam vignette biru `rgba(15,18,35,0.45)`.
- Komposisi mengikuti `meta.outputWidth/outputHeight` (default 1080x1920); UI dibuat di ruang 1080x1920 lalu `scale(OW/1080)` (`UIWrap`); render 1080 ≈ 2–2,5× lebih lama dari 720.
- Wrapper UI `pop`/animasi yang berisi child `position:absolute` harus `position:absolute; inset:0`, kalau tidak tingginya 0 dan layar tampak hitam.

## Geometri / material
- Semua `MeshToonMaterial` + `gradientMap` NearestFilter. Kulit/hijab/poncho memakai ramp matte 2-step `[215,255]` (tanpa bercak terang di dahi). Penyebab bercak bulat di dahi: `spotLight` dengan toon material → jangan pakai spotLight dekat karakter; pakai directional/point lembut.
- `LatheGeometry`: urutan profil harus **bawah → atas** (kalau terbalik, normal terbalik & hijab tampak hitam). Haluskan profil dengan `SplineCurve.getPoints(48)`, segmen 48. Outline inverted-hull pada lathe = 0 (kalau tidak muncul lembaran gelap).
- Kamera jangan terlalu dekat: fov 28–34 pada jarak 2 m memenuhi layar dengan satu wajah. Kamera dapur diletakkan menyamping (x ±2.5) atau over-the-shoulder dari belakang karakter (jarak ≥1.7 m, fov ~48, bahu/kepala lawan bicara jadi foreground blur di tepi).
- Skuter: depan = +x, `rotY=0`; pengendara di dalam grup skuter dengan `rotY=π/2`, posisi x −0.12, badan condong 0.14 rad, lengan di-scale-y 1.32 supaya tangan sampai stang; getaran `sin(frame*1.15)*0.015`; sorot lampu = `pointLight` + cahaya kuning di aspal (bukan kerucut putih).
- Kendaraan lewat jangan di depan kamera (menutupi layar). Truk DAMKAR merah lewat di belakang pos (z −2.05).
- Objek bening (plastik martabak) tidak boleh berupa kerucut/bola transparan (tampak seperti artefak kaca).

## Audio
- Mix: `tools/mix.py` (ambience hujan, BGM, SFX sintetis, ducking) + voiceover asli di-resample ke 44.1 kHz stereo. Suara agak turun (~1.4 dB) karena skala mix; dialog tetap dominan.
- Lip-sync: bentuk mulut dari envelope RMS (`audio.json`), berganti tiap 2 frame selama suara aktif, `closed` di jeda.

## Proses kerja yang berhasil
1. Audit file → 2. alignment → 3. shot list (`build_script.py`) → 4. still uji beberapa shot → 5. perbaiki → 6. render penuh di background → 7. cek frame rusak + sampel frame → 8. kirim MP4 + catatan jujur.
Pengguna cenderung mengirim revisi bertahap berupa paket "rules + reference_frames + prompt"; bandingkan hasil dengan `reference_frames/` setiap kali.
