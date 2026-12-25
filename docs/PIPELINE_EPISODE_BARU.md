# Pipeline: dari naskah + WAV menjadi MP4

Semua perintah dijalankan dari folder `project_template/` (salin dulu ke folder kerja, mis. `cp -r project_template work && cd work`).

## 0. Persiapan
```bash
npm install --legacy-peer-deps
pip install --break-system-packages numpy scipy   # bila belum ada
mkdir -p inputs out
cp /path/voice_pengguna.wav inputs/voice.wav       # WAV dari pengguna
```
`export VOICE_WAV=inputs/voice.wav` (default sudah itu).

## 1. Naskah → `tools/script_lines.json`
Format: `[["L01","NARATOR","teks..."],["L04","KAK SARI","teks..."], ...]` (id, pembicara, teks persis dari pengguna). Jangan mengubah/menambah kalimat.
Contoh: `examples/episode01_pesanan_pos_ronda/script_lines.json`.

## 2. Timing kata + lip-sync → `src/data/lines.json`, `src/data/audio.json`
- Jalur A (disarankan bila model bisa diunduh): `whisper inputs/voice.wav --language id --word_timestamps True --output_format json`, lalu `python3 ../skills/kacaurus-animation-style/scripts/whisper_to_words.py ...` (lihat SKILL.md).
- Jalur B (cadangan, offline): `python3 tools/align.py` (menyelaraskan baris naskah ke segmen suara; cetak jumlah segmen vs baris — harus mendekati sama, atur argumen `mingap` kalau tidak). Hasil = estimasi, laporkan.
Keluaran harus punya `lines.json` (tiap baris: id, speaker, start, end, words[word,start,end]) dan `audio.json` (duration, frames, mouth[], amp[]).

## 3. Shot list → `tools/build_script.py`
File ini menghasilkan `src/data/episodeScript.json`. Untuk cerita baru **tulis ulang bagian shot (`S(...)`)**, pertahankan kerangka (helper `cam`, `at`, KMAP, dof/car, caption builder, overlay, SFX cue):
- `S(id, (line_id, kata_pemicu), env='kitchen'|'night', camera=cam(from,to,lookAt,fov,shake=), actors=[...], props=[...])`
- Shot dimulai di kata pemicu & berlangsung sampai shot berikutnya. Aturan tempo: 1.5–3.5 dtk per shot, hook 0–5 dtk (rules/04).
- Aktor: `raka(...)`/`sari(...)` pose `stand|sit_table|sit_bench|ride`, `eyes`, `brows`, `mouth`, `headYaw`, `poncho`, `phone`.
- Props: `money, notes, martabak, coffee, umbrella, scooter(riders=[...], scroll=..)`. Tokoh/properti baru → tambah di `Character.tsx` / `World.tsx` (ikuti rules/02, 06).
- Shot UI: `kind='call'|'lock'|'chat'` dengan field `ui` (lihat contoh di build_script).
- Dapur close-up: set `dof=True` (bokeh CSS aktif otomatis untuk env kitchen); kamera over-the-shoulder lihat shot `s06/s08` di contoh.
- Story-specific lain: judul catatan tulisan tangan & jumlah garis turus di `UI.tsx` (`HandNote`), teks end card di `overlays` dalam `build_script.py`, `meta.episodeTitle`, SFX di daftar `cues`.
Jalankan `python3 tools/build_script.py` (opsi: `OUT_W=720`, `WATERMARK_TEXT="..."`, `END_FOOTER="..."`) → cetak daftar shot + total frame (harus = durasi audio + ekor end card).

## 3b. Cek fisika (rules/09)
`python3 tools/collision_check.py` — harus `FISIKA OK`. Daftarkan furnitur/penghalang baru di `tools/solids.json` lebih dulu. Pakai helper `src/physics.ts` (dropBounce, springFollow, settle, accelDecel, raindrop, swing) untuk gerak yang butuh fisika.

## 4. Audio mix → `public/mix.wav`
`python3 tools/mix.py` (ambience, BGM, SFX dari `sfx`, voiceover asli).

## 5. Still uji
```bash
node tools/stillsf.mjs out/t1 <frame> <frame> ...   # beberapa frame kunci
python3 tools/sheet.py out/t1 <frame> <frame> ...   # gabung jadi out/t1/sheet.png
```
Minimal: hook/uang, dapur dialog (over-the-shoulder), motor 3/4 hujan, pos ronda malam, UI HP, catatan tulisan tangan, end card. Tampilkan ke pengguna, perbaiki, ulangi.

## 6. Render penuh (background, concurrency 1)
```bash
(CONC=1 nohup node tools/render.mjs "" "$PWD/out/episode.mp4" > out/render.log 2>&1 &)
cat out/progress.txt    # pantau
```

## 7. Verifikasi & kirim
- `ffprobe`: 1080x1920 (atau OUT_W pilihan), 30 fps, durasi ≈ audio, ada audio aac.
- Scan lonjakan antar-frame (lihat LESSONS_LEARNED); sampel frame (`ffmpeg ... select ... tile`) dan lihat.
- Salin ke nama bersih (huruf/angka/spasi), kirim, tulis catatan jujur (timing estimasi? hal yang ditambah sendiri? hal yang belum dicek?).
