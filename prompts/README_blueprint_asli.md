> CATATAN ZAV v2: bagian watermark dan resolusi 720x1280 di dokumen ini SUDAH DIGANTI oleh rules/00_OVERRIDE_ZAV_v2.md (tanpa watermark, default 1080x1920).

# Kacaurus-Style Animation Blueprint & Reference Pack (Complete)

Paket ini berisi kumpulan aturan teknis (*Style Bible*) lengkap, spesifikasi *rigging* 3D, properti lokal, efek hujan & pencahayaan, desain UI 2D, skema skrip JSON, *Master Prompt* untuk AI Coding/Agent (seperti Antigravity, Cursor, Claude, Gemini), serta 14 potongan *frame* referensi asli dari video untuk membangun ulang gaya animasi **@kacaurus** menggunakan **Remotion + Three.js (React Three Fiber) + FFmpeg**.

## Struktur Folder

- `README.md` — Panduan penggunaan paket ini.
- `rules/01_visual_and_shader_rules.md` — Spesifikasi kanvas, palet warna, *toon shader*, *outline*, pencahayaan dasar, kamera, dan **aturan watermark wajib 10%**.
- `rules/02_character_rig_and_expression_rules.md` — Proporsi karakter *blocky*, hierarki *rig/pivot* Three.js, sistem ekspresi wajah 2D/SVG, dan aturan animasi prosedural.
- `rules/03_ui_overlays_and_subtitle_rules.md` — Spesifikasi UI HP (panggilan masuk, *lock screen*, WhatsApp), animasi kertas catatan 2D, *subtitle* dinamis bergaya TikTok, dan *end card*.
- `rules/04_audio_pacing_and_storytelling_rules.md` — Struktur naskah cerita 90 detik, *pacing* adegan, aturan *audio mixing*, dan integrasi *word-level timestamps* (Whisper).
- `rules/05_remotion_threejs_architecture.json` — Contoh skema JSON (*EpisodeScriptSchema*) untuk memisahkan cerita baru dari kode komponen.
- `rules/06_environment_props_and_fx_rules.md` — Spesifikasi geometri properti lokal (dapur, halte, skuter, Damkar), sistem partikel hujan 3D, *rim light*, *contact shadow*, *micro-motion*, dan *SFX cue sheet*.
- `prompts/MASTER_AI_CODING_PROMPT.md` — *Prompt* siap pakai untuk diberikan ke Antigravity / AI Coding Assistant bersama folder ini.
- `reference_frames/` — 14 *frame* PNG (`576x1024`) dari momen kunci video referensi.

## Cara Menggunakan Paket Ini

1. Ekstrak seluruh isi ZIP ini ke dalam folder proyek Remotion / Antigravity Anda.
2. Pastikan AI Agent membaca seluruh file di folder `rules/` dan melihat gambar-gambar di `reference_frames/`.
3. Salin isi `prompts/MASTER_AI_CODING_PROMPT.md`, isi cerita baru Anda pada bagian `[CERITA BARU]`, lalu jalankan.
4. Jalankan `npx remotion render` di komputer lokal (Node.js + Chromium/WebGL + FFmpeg) untuk menghasilkan video MP4 final.
