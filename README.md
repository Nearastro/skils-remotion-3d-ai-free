# Skils Remotion 3D AI Free

Paket skill AI dan template produksi animasi 3D bergaya menggunakan Remotion dan Three.js. Isi repo ini berasal dari KACAURUS ZAV Pack v1.2.5.

## Mulai

1. Baca [`00_BACA_DULU.md`](00_BACA_DULU.md) dan [`BOOTSTRAP_PROTOCOL.md`](BOOTSTRAP_PROTOCOL.md).
2. Jalankan pemeriksaan integritas paket:

   ```bash
   python3 verify_pack.py
   ```

3. Untuk memasang skill dan perintah Claude Code, tinjau `install_skills.sh`, lalu jalankan:

   ```bash
   bash install_skills.sh
   ```

   Muat ulang Claude Code, lalu gunakan `/KacaurusV1.2.5`.

## Isi paket

- `skills/kacaurus-animation-style/` — skill produksi animasi AI.
- `project_template/` — project Remotion + Three.js, contoh episode, dan alat bantu.
- `configs/` — konfigurasi kamera, karakter, lingkungan, material, tekstur, shader, lighting, physics, dan render.
- `references/` dan `reference_frames/` — video dan gambar referensi beserta metadata.
- `docs/`, `rules/`, dan `prompts/` — dokumentasi, aturan, dan prompt kerja.

Template menyertakan contoh episode lama; sesuaikan komponen dan kontennya untuk proyek baru. Pemeriksaan `verify_pack.py` hanya memeriksa integritas paket, bukan instalasi dependency atau keberhasilan build/render. Lihat [`docs/INSTALLATION.md`](docs/INSTALLATION.md) untuk kebutuhan runtime dan langkah verifikasi.

## Lisensi

Repo ini tidak menyertakan file lisensi. Visibilitas publik tidak dengan sendirinya memberikan izin penggunaan ulang atau redistribusi.
