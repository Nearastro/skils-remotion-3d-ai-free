# Master Prompt untuk Antigravity / AI Coding Assistant (Remotion + Three.js)

Salin dan tempel prompt di bawah ini ke Antigravity atau AI Coding Assistant Anda setelah Anda mengekstrak folder `rules/` dan `reference_frames/` ke dalam direktori proyek.

---

```text
Kamu adalah Senior Creative Developer yang ahli di Remotion, Three.js (@react-three/fiber, @remotion/three), dan SVG/CSS Motion Design.

Tugasmu adalah membangun proyek Remotion (1080x1920, 30fps) untuk membuat video animasi storytelling bergaya persis seperti referensi gambar di folder `reference_frames/` dan mematuhi SELURUH aturan teknis di folder `rules/` (file 01 sampai 06).

WAJIB PATUHI ATURAN BERIKUT:
1. Visual, Shader, & Watermark (`rules/01_visual_and_shader_rules.md`):
   - Gunakan `MeshToonMaterial` dengan 3-step gradient map dan Inverted Hull Outline berwarna cokelat/abu gelap (`#3B2F2F`) pada semua karakter dan properti utama.
   - Gunakan palet warna pastel hangat untuk adegan dalam ruang dan biru-ungu redup untuk adegan hujan malam.
   - Tambahkan Depth of Field lembut dan FOV kamera sempit (28-38 derajat).
   - TANPA watermark (default). Lihat rules/00_OVERRIDE_ZAV_v2.md.

2. Karakter, Rigging, & Ekspresi (`rules/02_character_rig_and_expression_rules.md`):
   - Bangun komponen `<BlockyCharacter />` modular dengan proporsi kepala kotak membulat (`RoundedBox`), badan kapsul, dan lengan/tangan sederhana.
   - Pisahkan pivot untuk `PelvisGroup`, `HeadGroup`, `LeftShoulderPivot`, dan `RightShoulderPivot` agar bisa dianimasikan dengan `interpolate()` dan `spring()`.
   - Tempelkan `<FacePlane />` 2D SVG di depan wajah dengan state mata (`normal`, `half_lid`, `closed`, `wide`, `look_side`), alis (`neutral`, `angry`, `sad`, `raised`), blush pipi permanen, serta mulut *lip-sync* (`closed`, `open_small`, `open_wide`).
   - Tambahkan kedipan mata otomatis setiap ~3 detik.

3. UI Overlays, Subtitle, & End Card (`rules/03_ui_overlays_and_subtitle_rules.md`):
   - Bangun komponen UI HTML/CSS: `<PhoneIncomingCall />`, `<PhoneLockScreenNotif />`, `<WhatsAppChatScreen />`, dan `<HandwritingNoteOverlay />` (SVG stroke animation).
   - Bangun `<TikTokSubtitleEngine />` di sepertiga bawah layar dengan font kapital tebal ber-outline hitam, maksimal 2-4 kata per tampilan, dan badge nama pembicara berwarna di atasnya.
   - Bangun `<EndCard />` dengan backdrop blur + teks `TAMAT` kuning dan subjudul seri.

4. Properti Lokal, Efek Hujan, Rim Light, & Micro-Motion (`rules/06_environment_props_and_fx_rules.md`):
   - Bangun properti spesifik (meja taplak kotak-kotak, toples kerupuk, keranjang HP, uang 100k, halte bus, skuter, kendaraan lewat) sesuai skala di aturan 06.
   - Implementasikan `<RainSystem />` deterministik berbasis `InstancedMesh` + percikan cincin di permukaan aspal/atap.
   - Pasang *rim light* hangat jendela dapur, *PointLight* kuning di bawah atap halte malam, *contact shadow* di bawah objek, serta *camera shake* / *spring bounce* halus.

5. Arsitektur Berbasis Data (`rules/05_remotion_threejs_architecture.json` & `rules/04_audio_pacing_and_storytelling_rules.md`):
   - Semua adegan, posisi kamera, ekspresi karakter, UI HP, SFX cue, dan subtitle harus dibaca dari satu file `episodeScript.json` sehingga mudah diganti untuk cerita baru.

CERITA BARU YANG HARUS DIBUAT KE DALAM `episodeScript.json`:
[TULISKAN NASKAH CERITA BARU ANDA DI SINI — lengkap dengan pembagian adegan, dialog antar karakter, dan sisipan chat/telepon HP]

Mulai dengan membuat struktur folder `src/` yang rapi, menginstal package yang diperlukan (`@remotion/three`, `three`, `@types/three`, `@react-three/fiber`, `@react-three/drei`), lalu tuliskan kode lengkap komponen-komponennya dan siapkan untuk dirender.
```
