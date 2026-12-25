# Aturan 04: Storytelling, Pacing, Audio Mixing, & Sinkronisasi Whisper

## 1. Formula Naskah Cerita (Format 75 - 105 Detik)
Gaya penceritaan `@kacaurus` bertumpu pada *micro-storytelling* berlatar kehidupan sehari-hari di Indonesia dengan sentuhan misteri atau komedi hangat:
1. **Hook (0 - 5 detik):** Langsung masuk ke inti konflik atau kejanggalan tanpa basa-basi (*"Pelanggan yang batal tiga malem itu ternyata bayar dobel tiap batal..."*).
2. **Setup & Interaksi (5 - 25 detik):** Dialog singkat 2 karakter di ruangan akrab (dapur/meja makan) untuk membangun karakter dan memberi petunjuk.
3. **Aksi & Eskalasi (25 - 65 detik):** Perpindahan lokasi (naik motor di tengah hujan, menunggu di halte), diselingi *insert* layar HP (panggilan/chat) yang memicu ketegangan waktu.
4. **Resolusi & Cliffhanger (65 - 95 detik):** Masalah selesai sebagian, tapi muncul pengait untuk episode berikutnya (*"Besok dia ambil sendiri. Akhirnya gue bakal lihat mukanya."*), ditutup *End Card* `TAMAT`.

## 2. Aturan Pacing & Potongan Adegan
- **Buang Jeda Napas:** Pada rekaman *voiceover*, potong semua jeda diam di atas `0.25 detik` agar alur bicara terasa rapat dan tidak membosankan (kecuali jeda dramatis yang disengaja sebelum *punchline* atau *twist*).
- **Durasi Shot Rata-Rata:** `1.5 hingga 3.5 detik` per sudut kamera.
- **Variasi Visual:** Setiap 10–15 detik di adegan 3D, selipkan variasi visual berupa *UI Insert* (layar HP), *Close-up* properti (uang, bungkus makanan), atau *2D Overlay* (catatan kertas).

## 3. Aturan Audio Mixing
- **Voiceover / Dialog:** Prioritas utama (`-3 dB` hingga `-6 dB` peak). Gunakan EQ (*high-pass filter* 80Hz) dan *compressor* ringan agar suara vokal padat dan jelas di speaker HP.
- **Sound Effects (SFX):** Sangat penting untuk menghidupkan dunia 3D yang minimalis (`-14 dB` hingga `-18 dB`). Wajib ada:
  - Ambience hujan (saat adegan luar ruang, volume otomatis turun *ducking* saat dialog masuk).
  - Suara dering/getar HP & nada notifikasi pesan.
  - Suara mesin motor/truk lewat (*panning* dari kiri ke kanan stereo).
  - Suara gemerisik kertas/plastik.
- **Background Music (BGM):** Lo-fi/akustik/misteri lembut (`-22 dB` hingga `-26 dB`), tidak boleh menyaingi kejelasan vokal.

## 4. Pipeline Sinkronisasi Otomatis (Whisper -> Remotion)
Agar kode Remotion tahu persis kapan memunculkan kata *subtitle* dan menggerakkan mulut karakter:
1. Gabungkan seluruh trek audio dialog menjadi satu file master (`master_voice.wav`) atau per adegan.
2. Jalankan **Whisper** dengan opsi *word-level timestamps*:
   ```bash
   whisper master_voice.wav --language id --word_timestamps True --output_format json
   ```
3. Konversi hasil JSON Whisper menjadi array objek sederhana untuk Remotion:
   - `word`: teks kata
   - `startFrame`: `Math.round(start_seconds * 30)`
   - `endFrame`: `Math.round(end_seconds * 30)`
   - `speaker`: `"RAKA" | "KAK SARI" | "NARATOR" | ...`
4. Komponen `<SubtitleEngine />` dan `<CharacterRig />` di Remotion membaca array yang sama untuk menampilkan teks dan menggerakkan mulut karakter secara serentak.
