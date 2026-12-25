# Aturan 09 — Fisika & Realisme Gerak (ZAV)

Tujuan: semua benda, karakter, dan efek bergerak masuk akal. Tidak ada karakter berjalan menembus gembok/pintu/dinding,
tidak ada benda melayang atau tenggelam ke meja, dan gerakan punya berat. Semua harus **deterministik dari frame**
(`useCurrentFrame()`), memakai rumus analitik `posisi = f(t)`, tanpa `Math.random()` atau waktu nyata.
Helper siap pakai: `project_template/src/physics.ts`. Pengecek otomatis: `python3 tools/collision_check.py`.

## 1. Benda padat tidak boleh ditembus
- Dinding, pintu, gembok, pagar, tiang, meja, kursi, bangku, rolling door = **solid**. Karakter dan kendaraan hanya lewat lewat celah yang nyata (pintu terbuka, jalan kosong).
- Pintu/gembok/pagar: urutan wajib **tangan ke gembok → buka (anim kunci/engsel) → baru lewat**. Dilarang `pos` karakter melintasi bidang pintu saat pintu tertutup.
- Karakter berjalan = berhenti di depan penghalang; kaki tidak boleh masuk ke kursi/meja. Saat berdiri dari kursi, geser dulu ke belakang/samping kursi (jarak ≥ 0,35 m dari tepi kursi).
- Daftarkan tiap furnitur/penghalang baru di `tools/solids.json` (kotak xmin,xmax,ymin,ymax,zmin,zmax), lalu jalankan `collision_check.py` sebelum render still.
- Lihat tiap shot dari minimal 2 sudut (still uji) untuk menangkap penembusan yang tidak terdeteksi (rambut/tudung menembus bahu, lengan masuk badan, payung menembus tubuh).

## 2. Gravitasi, jatuh, dan memantul
- Jatuh: `y(t) = y0 − ½·g·t²` (g visual ≈ 9,8 m/s²; di 30 fps pakai `t = frame/30`). Awal lambat, makin cepat (ease-in), bukan linear.
- Memantul: tiap pantulan memakai ≈ 30–45 % kecepatan sebelumnya, berhenti setelah 2–3 pantulan. Benda ringan (kertas) turun pelan sambil bergoyang (flutter), bukan jatuh seperti batu.
- Benda yang diletakkan mengendap (settle): turun, sedikit overshoot 1–2 frame, diam. Tidak berhenti mendadak di udara.
- Dilarang benda melayang tanpa penyangga. Properti di meja harus `y = tinggi_permukaan` (cek `collision_check.py`).

## 3. Kontak, bayangan, dan skala
- Setiap benda yang menyentuh permukaan punya contact shadow di bawahnya; saat terangkat, bayangan melebar, memudar, dan menjauh.
- Arah bayangan konsisten dengan sumber cahaya utama di semua shot satu adegan.
- Skala konsisten antar shot (cangkir ≈ 0,1 m, kotak martabak ≈ 0,4 m, kursi duduk ≈ 0,45 m, pintu ≈ 2 m).

## 4. Momentum, inersia, follow-through
- Mulai bergerak = akselerasi (ease-out cepat); berhenti = deselerasi. Hindari gerakan linear konstan kecuali mesin.
- Overlapping action: kepala, tudung, poncho, rambut, tali, dan ujung kain **tertinggal** 3–6 frame lalu menyusul dan berayun redam (`spring` Remotion, damping 12–16).
- Antisipasi sebelum aksi besar (membungkuk sebelum melompat, menarik tangan sebelum melempar), dan recovery setelahnya.
- Karakter yang berhenti mendadak: badan sedikit maju lalu kembali.

## 5. Kendaraan
- Roda berputar `θ = jarak / jari-jari` (tanpa slip); kecepatan latar bergulir harus konsisten dengan putaran roda.
- Suspensi bergetar halus (`sin(frame·1.15)·0.015`), badan condong ke dalam tikungan dan ke belakang saat akselerasi, ke depan saat mengerem.
- Pengendara: tangan **menyentuh grip stang** (ukur jarak tangan–stang < 3 cm), pantat di jok, badan condong sesuai gerak.
- Kendaraan lain lewat di jalur yang nyata (di jalan, bukan di atas trotoar/orang) dan tidak menutupi kamera.

## 6. Tangan dan benda yang dipegang
- Benda yang dipegang menempel ke tangan (parent ke grup tangan) dan ikut gerak; tangan menutup di sekeliling benda, tidak menembusnya.
- Menaruh/mengambil benda: tangan mendekat → kontak → benda ikut → lepas. Jangan benda berpindah sendiri antar frame.
- Menulis: ujung pulpen menyentuh kertas tepat di ujung garis yang sedang tergambar.

## 7. Cairan, uap, hujan, kain
- Hujan: tetes jatuh dengan percepatan ringan, sedikit miring searah angin yang konsisten; riak **hanya** muncul di titik tetes menyentuh permukaan, sinkron dengan waktu jatuh.
- Uap/asap: naik pelan, melebar, memudar, bergelombang halus; tidak menembus benda padat di atasnya.
- Cairan di gelas: permukaan datar horizontal; saat gelas digerakkan, bergoyang sebentar lalu tenang.
- Payung/poncho di hujan: tetes memantul/mengalir pada permukaan, kain bergoyang oleh angin yang sama.

## 8. Pemeriksaan sebelum render penuh
1. `python3 tools/collision_check.py` → harus "FISIKA OK".
2. Still uji di momen aksi: benda jatuh, kendaraan melaju, tangan memegang, karakter masuk/keluar lewat pintu.
3. Putar/scrub beberapa frame berurutan (mis. tiap 3 frame) dan cari: loncatan posisi, benda berkedip antar tempat, kaki tergelincir, bayangan lepas dari benda.
4. Laporkan ke pengguna temuan yang belum bisa diperbaiki.
