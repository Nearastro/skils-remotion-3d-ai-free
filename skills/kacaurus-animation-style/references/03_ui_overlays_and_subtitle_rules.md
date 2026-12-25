# Aturan 03: UI Overlays, Animasi 2D, Subtitle TikTok, & End Card

Referensi visual: `reference_frames/07_ui_panggilan_masuk_00m31s.png`, `09_ui_notifikasi_wa_00m43s.png`, `10_ui_chat_whatsapp_00m46s.png`, `12_2d_overlay_catatan_tangan_01m27s.png`, `14_end_card_tamat_01m33s.png`.

Semua elemen di bawah ini dibuat menggunakan **HTML/CSS/SVG murni di atas lapisan Canvas 3D** dalam Remotion, agar teks 100% tajam dan bebas *typo*.

## 1. Simulasi Layar Ponsel (Phone UI Insert)
Saat adegan memotong ke layar HP, tampilkan bingkai ponsel tipis (bezel gelap + garis tepi warna bodi HP, misal merah `#C94A38` seperti di referensi) memenuhi 85–95% tinggi layar, atau *zoom-in* penuh:
- **Layar Panggilan Masuk (`07_ui_panggilan_masuk_00m31s.png`):**
  - Background: Gradien biru tua keunguan (`#283048` ke `#434D6E`).
  - Status bar atas: Jam (`20.50`), ikon sinyal, `4G`, baterai.
  - Avatar bulat abu-abu standar, Nama Kontak (`Kak Sari`, tebal, putih), Subteks (`Panggilan masuk` atau timer `00:00` -> `00:01` saat diangkat).
  - Tombol bawah: Lingkaran merah (Tolak) dan lingkaran hijau (Terima).
- **Layar Lock Screen + Notifikasi (`09_ui_notifikasi_wa_00m43s.png`):**
  - Jam digital sangat besar di tengah atas (`21.45`, font tipis/medium putih).
  - Kartu notifikasi kaca buram (*frosted glass* putih transparan `rgba(255,255,255,0.88)`, `border-radius: 16px`), ikon WhatsApp hijau kecil + teks `Pesan · sekarang`, Nama Pengirim huruf kapital tebal (`MAMAH`), isi pesan (`Keranjang. Lima belas menit.`).
- **Layar Chat WhatsApp (`10_ui_chat_whatsapp_00m46s.png`):**
  - Header hijau tua/putih khas WA, tombol kembali `<`, avatar, nama kontak.
  - Background wallpaper pola halus krem/abu muda (`#EFEAE2`).
  - Bubble pesan masuk (putih `#FFFFFF`, rata kiri) dan bubble pesan keluar (hijau muda `#D9FDD3`, rata kanan) lengkap dengan jam (`21.47`) dan ikon centang dua biru (`✓✓`).
  - Bar bawah: Input pill putih `Ketik pesan` + tombol kirim lingkaran hijau.

## 2. Overlay Animasi 2D Kertas Catatan (`12_2d_overlay_catatan_tangan_01m27s.png`)
- **Kertas:** Kertas bergaris tipis warna krem (`#FDFBF7`) dengan garis horizontal biru/abu tipis dan margin atas merah/biru, sedikit miring (`rotate(-1deg)`).
- **Teks Daftar:** Font menyerupai tulisan tangan spidol/pulpen tebal (`Patrick Hand` atau `Permanent Marker`), huruf kapital (`KERUPUK RAKA`, `CABE 1 KG`, `KERUPUK 2 BAL`, `MINYAK 2 L`).
- **Animasi Menulis:** Gunakan SVG `<path>` dengan animasi `strokeDashoffset` dari panjang penuh ke `0` untuk menggambar garis turus (IIII + garis miring ke-5), sambil menggerakkan gambar PNG transparan tangan memegang pulpen mengikuti ujung koordinat `(x, y)` garis tersebut.

## 3. Sistem Subtitle Dinamis (TikTok / @kacaurus Style)
Subtitle WAJIB selalu terbaca jelas di atas adegan 3D maupun UI HP:
- **Posisi:** Di sepertiga bawah layar (`bottom: 18% - 22%`), rata tengah (*center-aligned*).
- **Tipografi Teks Utama:**
  - Font: Sans-serif sangat tebal dan padat (*condensed bold*, mis. `Montserrat ExtraBold`, `Anton`, atau `Oswald Bold` / `Poppins Black`).
  - Huruf: **SEMUA KAPITAL (UPPERCASE)**, `font-size: 46px - 54px` (pada kanvas 1080x1920), `line-height: 1.15`.
  - Warna: Putih `#FFFFFF` dengan **outline hitam tebal** (`-webkit-text-stroke: 3px #111111` atau `text-shadow` berlapis 8 arah) agar terbaca di atas latar terang maupun gelap.
  - Jumlah Kata per Tampilan: Maksimal `2 - 4 kata` per potong (*chunk*) agar ritmenya cepat dan nyaman dibaca.
- **Label Pembicara (*Speaker Badge*):**
  - Muncul tepat di atas baris *subtitle* saat karakter tertentu berdialog (hilang saat narasi *voiceover* orang pertama jika tidak diperlukan, atau tetap tampil).
  - Bentuk: *Pill/Rounded rectangle* kecil (`border-radius: 6px`, `padding: 4px 12px`), teks kapital kecil (`font-size: 20px`, tebal).
  - Kode Warna Label per Karakter:
    - `RAKA`: Latar abu-abu terang `#E5E7EB`, teks gelap `#1F2937`.
    - `KAK SARI`: Latar ungu/pink pastel `#D946EF` atau `#C084FC`, teks putih `#FFFFFF`.
    - `LEVEL NOL` (atau karakter misterius): Latar biru keabu-abuan gelap `#475569`, teks putih `#FFFFFF`.

## 4. End Card (`14_end_card_tamat_01m33s.png`)
- **Latar:** Adegan 3D terakhir diberi efek gelap dan blur (`filter: blur(12px) brightness(0.45)`).
- **Teks Tengah:**
  - Judul Utama: `TAMAT` (ukuran besar, tebal, warna kuning hangat `#FACC15`).
  - Subjudul: `SERI XX · JUDUL EPISODE` (huruf kapital, putih `#FFFFFF`, spasi huruf renggang `letter-spacing: 2px`).
- **Footer Bawah:** Nama brand/channel (mis. `KACAURUS` atau nama channel Anda) dengan warna putih/kuning lembut.
