# Arena Logika

Kumpulan game asah logika dalam satu aplikasi: https://iiddon.github.io/arena-logika/

## Isi

- **Game milik iiddon** (dibuka langsung dari repo aslinya, jadi setiap perbaikan di sana otomatis ikut):
  Shikaku (`../shikaku/`), Slitherlink (`../slitherlink/`), KenKen (`../kenken/`), Sokoban (`../sokoban/`), Masyu (`../masyu/`).
- **Game baru** (ada di repo ini, `games.js`): Mine Logic, Light Up, Lights Out, 2048, Flow Connect.
  Setiap level dibuat dari seed tetap, jadi papannya sama di semua perangkat.
- 30 tema (`themes.js`), Tantangan Harian Light Up 7×7, progres, pencapaian, ekspor/impor cadangan.

## Cara kerja game milik iiddon di dalam Arena

Arena membuka `../<game>/?arena=1` di dalam bingkai. Di tiap repo game ada `IN_ARENA`:
saat dibuka di dalam Arena, game tidak memasang pengaman tombol kembali sendiri, menerima pesan
`arena-back` dari Arena, dan mengirim `arena-exit` saat tombol kembali ditekan di berandanya.
Bintang dan progres dibaca langsung dari penyimpanan tiap game (alamatnya sama, `iiddon.github.io`).

## File

`index.html`, `style.css`, `app.js` (kerangka), `games.js` (5 game baru), `themes.js`, `sw.js`, `manifest.json`, ikon, `img/` (ikon game).

Naikkan `APP_VERSION` di `app.js` dan `CACHE` di `sw.js` setiap kali upload.
