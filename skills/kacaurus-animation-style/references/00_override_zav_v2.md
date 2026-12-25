# 00 — OVERRIDE ZAV v2 (prioritas tertinggi)

Aturan di file ini MENGGANTIKAN aturan lain di paket yang bertentangan (rules 01–08, prompts/, skill, CLAUDE.md lama).

1. **Tanpa watermark secara default.** Teks `Tes Niru Animasi Kacaurus` DIHAPUS dari paket. Jangan menampilkan watermark apa pun,
   kecuali pengguna menyebutkan teks watermark miliknya sendiri (set `WATERMARK_TEXT="teks"` saat `python3 tools/build_script.py`;
   opsional `WATERMARK_OPACITY`). Footer end card kosong kecuali pengguna memberi teksnya (`END_FOOTER`).
2. **Resolusi default HD vertikal 1080x1920**, 30 fps. `OUT_W=720 python3 tools/build_script.py` untuk versi cepat 720x1280.
   Render 1080x1920 ≈ 2–2,5× lebih lama daripada 720x1280 (≈45–60 mnt untuk 100 dtk video di 2 CPU): jalankan di background.
   Tawarkan 720x1280 hanya bila pengguna butuh cepat / file kecil.
3. **Kacaurus = referensi gaya saja.** Ikuti tema (toon blocky 3D, outline `#3B2F2F`, palet hangat/malam hujan), sinematografi
   (bokeh ala SLR, grading hangat, vignette, rim light, push-in halus), ritme shot, subtitle TikTok, UI HP. Gunakan karakter, nama, dan
   dunia ORIGINAL sesuai cerita pengguna. Kata "Kacaurus", logo, atau wordmark @kacaurus tidak boleh muncul di video.
   Tokoh contoh Raka/Kak Sari hanya untuk episode contoh; untuk cerita baru ubah nama/warna/rambut/aksesori.
4. Verifikasi akhir: pastikan tidak ada teks watermark/“Kacaurus” di frame mana pun, dan resolusi output sesuai.
5. **Fisika wajib** — lihat `rules/09_physics_and_realism.md` (tidak menembus benda padat, tidak melayang, gerak punya berat).
