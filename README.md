# Arena Logika

Kumpulan game asah logika dalam satu aplikasi: https://iiddon.github.io/arena-logika/

## Isi

- **Game milik iiddon** (dibuka langsung dari repo aslinya, jadi setiap perbaikan di sana otomatis ikut):
  Shikaku (`../shikaku/`), Slitherlink (`../slitherlink/`), KenKen (`../kenken/`), Sokoban (`../sokoban/`), Masyu (`../masyu/`), Kandang Dua (`../kandang-dua/`).
- **Game baru** (ada di repo ini, `games.js`): Lights Out. Light Up bawaan tetap dipakai untuk Tantangan Harian.
  Setiap level dibuat dari seed tetap, jadi papannya sama di semua perangkat.
- **Flow Connect** (`../flow-connect/`), **2048** (`../game-2048/`), **Mine Logic** (`../mine-logic/`), dan **Light Up** (`../light-up/`) kini punya repo sendiri dan dibuka di dalam Arena seperti game milikmu lainnya.
- 30 tema (`themes.js`), Tantangan Harian Light Up 7×7, progres, pencapaian, ekspor/impor cadangan.

## Cara kerja game milik iiddon di dalam Arena

Arena membuka `../<game>/?arena=1` di dalam bingkai. Di tiap repo game ada `IN_ARENA`:
saat dibuka di dalam Arena, game tidak memasang pengaman tombol kembali sendiri, menerima pesan
`arena-back` dari Arena, dan mengirim `arena-exit` saat tombol kembali ditekan di berandanya.
Arena lalu menampilkan pilihan: Kembali ke Arena, Keluar dari game, atau Batal keluar.
Di iPad/iPhone yang dipasang ke Home Screen (tanpa tombol kembali) ada tombol kecil Arena di pojok kiri bawah.
Bintang dan progres dibaca langsung dari penyimpanan tiap game (alamatnya sama, `iiddon.github.io`).

## File

`index.html`, `style.css`, `app.js` (kerangka), `games.js` (5 game baru), `themes.js`, `sw.js`, `manifest.json`, ikon, `img/` (ikon game).

Naikkan `APP_VERSION` di `app.js` dan `CACHE` di `sw.js` setiap kali upload.

Aplikasi terpasang berjalan layar penuh (bar status & navigasi Android disembunyikan). Saat game milik iiddon dibuka, warna latar dan bar atas mengikuti warna game itu.

## Dunia tema (versi 5)

Setiap tema (`themes.js`, bagian `WORLD`) punya huruf judul, gaya kartu (`cs`), partikel latar bergerak (`fx`),
hiasan besar (`scene`), paket suara (`snd`), bentuk konfeti (`cf`), dan sapaan sendiri.
Mengetuk area kosong memunculkan percikan sesuai tema. Ganti tema memakai transisi lingkaran.
Semua animasi mati bila "Kurangi gerakan" aktif.
