# KACAURUS ZAV PACK

Cara pakai: unggah ZIP ini ke Claude lain, lalu kirim prompt:

    Audit Zip ini dan ikuti instruksinya

Claude akan membaca semua aturan, memasang skill, memverifikasi paket, lalu menjawab:
"Semua aturan yg d buat ZAV sudah saya baca, Saya siap mulai project ini"
dan meminta Anda mengirim cerita (teks) + file WAV voiceover. Setelah itu video dibuat sesuai aturan.

Isi: `CLAUDE.md` (protokol) · `rules/` (01–08) · `skills/` · `prompts/` · `docs/` · `reference_frames/` · `project_template/` (proyek Remotion) · `examples/episode01_pesanan_pos_ronda/` (naskah, WAV, hasil acuan MP4).

v2: tanpa watermark, default HD 1080x1920, Kacaurus hanya sebagai referensi gaya (lihat rules/00_OVERRIDE_ZAV_v2.md). Watermark pribadi bisa ditambah lewat WATERMARK_TEXT.
v2.1: aturan fisika (rules/09) + helper src/physics.ts + pengecek tabrakan tools/collision_check.py.
