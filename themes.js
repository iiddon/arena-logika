/* Arena Logika — 30 tema. Tiap tema: warna, ornamen latar, warna konfeti.
   cost = bintang yang dibutuhkan untuk membuka (0 = terbuka sejak awal).
   pair = tema gelap pasangan untuk mode Gelap/Otomatis. */
(function (root) {
  'use strict';
  const T = (id, name, group, cost, dark, c, orn, conf, pair) => ({ id, name, group, cost, dark, c, orn, conf, pair: pair || null });
  const C = (bg, surf, ink, mut, line, acc, soft, softInk, board, accInk) => ({ bg, surf, ink, mut, line, acc, soft, softInk, board: board || surf, accInk: accInk || '#ffffff' });

  const THEMES = [
    // Klasik
    T('kertas', 'Kertas', 'Klasik', 0, false, C('#F5F3EE', '#FFFFFF', '#1B1A17', '#5E5B54', '#E2DED5', '#4338CA', '#E0E7FF', '#312E81'), 'grid', ['#4338CA', '#F59E0B', '#10B981', '#EC4899'], 'tengah-malam'),
    T('tinta', 'Tinta', 'Klasik', 0, false, C('#F4F4F2', '#FFFFFF', '#111111', '#555555', '#DDDDDA', '#111111', '#E7E7E4', '#111111'), 'lines', ['#111111', '#777777', '#BBBBBB'], 'tengah-malam'),
    T('kayu', 'Kayu', 'Klasik', 0, false, C('#EFE4D2', '#FBF6EE', '#3A2614', '#6B5440', '#E0D0B8', '#8B5A2B', '#F1E2CC', '#5A3412', '#F6ECDD'), 'lines', ['#8B5A2B', '#C08B5C', '#5A3412'], 'vulkanik'),
    T('batu-tulis', 'Batu Tulis', 'Klasik', 0, false, C('#DDE3E8', '#F4F6F8', '#1C2A36', '#4B5B69', '#C9D2DA', '#3B5B78', '#DCE6EF', '#1E3A52'), 'dots', ['#3B5B78', '#8FA9BF', '#1C2A36'], 'tengah-malam'),
    T('koran', 'Koran', 'Klasik', 0, false, C('#ECEAE4', '#F8F7F3', '#222222', '#575553', '#D9D6CE', '#B91C1C', '#F5DEDE', '#7F1D1D'), 'lines', ['#B91C1C', '#222222', '#9CA3AF'], 'tengah-malam'),
    T('monokrom', 'Monokrom', 'Klasik', 0, false, C('#E9E9E9', '#FFFFFF', '#171717', '#525252', '#D4D4D4', '#404040', '#E5E5E5', '#171717'), 'grid', ['#171717', '#737373', '#D4D4D4'], 'tengah-malam'),
    // Alam
    T('hutan', 'Hutan', 'Alam', 0, false, C('#EEF3EA', '#FFFFFF', '#1C2B1E', '#52645A', '#D3DFCE', '#2F7D4F', '#DCEFE0', '#14532D'), 'leaves', ['#2F7D4F', '#86EFAC', '#A16207'], 'aurora'),
    T('laut', 'Laut', 'Alam', 0, false, C('#E8F3F8', '#FFFFFF', '#0B2530', '#45606B', '#CFE3EC', '#0E7490', '#D5F0F7', '#164E63'), 'waves', ['#0E7490', '#67E8F9', '#FDE68A'], 'tengah-malam'),
    T('senja', 'Senja', 'Alam', 50, false, C('#FDEEE4', '#FFFFFF', '#3B1D0E', '#71503D', '#F3D9C7', '#C2410C', '#FFE4D2', '#7C2D12'), 'sun', ['#EA580C', '#F59E0B', '#DB2777'], 'vulkanik'),
    T('gurun', 'Gurun', 'Alam', 50, false, C('#F6EBD9', '#FFFBF4', '#3B2611', '#6E5536', '#E8D6B8', '#B45309', '#F8E3C3', '#78350F'), 'zigzag', ['#C2410C', '#D97706', '#65A30D'], 'vulkanik'),
    T('salju', 'Salju', 'Alam', 100, false, C('#EEF4FB', '#FFFFFF', '#14213D', '#4A5A78', '#D6E2F0', '#2563EB', '#DBEAFE', '#1E3A8A'), 'snow', ['#2563EB', '#93C5FD', '#FFFFFF'], 'tengah-malam'),
    T('musim-gugur', 'Musim Gugur', 'Alam', 100, false, C('#F8E9DC', '#FFF8F1', '#3A1F0B', '#6F5140', '#EBD3BF', '#B45309', '#F9E0C7', '#7C2D12'), 'leaves', ['#B45309', '#DC2626', '#CA8A04'], 'vulkanik'),
    // Pastel
    T('sakura', 'Sakura', 'Pastel', 0, false, C('#FFF1F4', '#FFFFFF', '#3B1F2B', '#7A5563', '#F5D0DA', '#BE185D', '#FCE7F3', '#831843'), 'petals', ['#F472B6', '#FBCFE8', '#FDE68A'], 'arcade'),
    T('mint', 'Mint', 'Pastel', 50, false, C('#ECFAF4', '#FFFFFF', '#12332A', '#4A6B61', '#CDEBDF', '#047857', '#D1FAE5', '#064E3B'), 'circles', ['#10B981', '#6EE7B7', '#FDE68A'], 'aurora'),
    T('lavender', 'Lavender', 'Pastel', 50, false, C('#F3F0FF', '#FFFFFF', '#261B44', '#5F547E', '#E0D9F7', '#6D28D9', '#EDE9FE', '#4C1D95'), 'stars', ['#8B5CF6', '#C4B5FD', '#F9A8D4'], 'galaksi'),
    T('peach', 'Peach', 'Pastel', 150, false, C('#FFF2EA', '#FFFFFF', '#3A2213', '#715444', '#F7DCCB', '#C2410C', '#FFE6D5', '#7C2D12'), 'circles', ['#FB923C', '#FDBA74', '#F9A8D4'], 'vulkanik'),
    T('langit', 'Langit', 'Pastel', 150, false, C('#EEF6FF', '#FFFFFF', '#0E2438', '#4A6077', '#D3E5F7', '#0369A1', '#E0F2FE', '#0C4A6E'), 'clouds', ['#0284C7', '#7DD3FC', '#FDE68A'], 'tengah-malam'),
    T('lemon', 'Lemon', 'Pastel', 200, false, C('#FEFBE8', '#FFFFFF', '#33290A', '#6B5E33', '#F2EAC2', '#A16207', '#FEF3C7', '#713F12'), 'dots', ['#EAB308', '#FDE047', '#84CC16'], 'vulkanik'),
    // Gelap & Neon
    T('galaksi', 'Galaksi', 'Gelap & Neon', 0, true, C('#0F1024', '#1A1C3A', '#EEF0FF', '#A9ADD6', '#2E3160', '#A78BFA', '#2E2A5E', '#E4DCFF', '#1A1C3A', '#1A1030'), 'stars', ['#A78BFA', '#F472B6', '#FDE68A']),
    T('cyber', 'Cyber', 'Gelap & Neon', 200, true, C('#0A0F14', '#121A22', '#E6F7FB', '#93AAB3', '#22313C', '#22D3EE', '#0E3440', '#A5F3FC', '#121A22', '#042F2E'), 'grid', ['#22D3EE', '#A3E635', '#F472B6']),
    T('arcade', 'Arcade', 'Gelap & Neon', 250, true, C('#140A1F', '#22102F', '#FCE7F3', '#C4A5BE', '#3A1D4D', '#F472B6', '#43173F', '#FBCFE8', '#22102F', '#3B0A2A'), 'pixels', ['#F472B6', '#FACC15', '#22D3EE']),
    T('tengah-malam', 'Tengah Malam', 'Gelap & Neon', 0, true, C('#0B1220', '#141D2E', '#E5EDF9', '#9AA8BF', '#243049', '#60A5FA', '#1C2C4A', '#BFDBFE', '#141D2E', '#0B1730'), 'stars', ['#60A5FA', '#A78BFA', '#FDE68A']),
    T('aurora', 'Aurora', 'Gelap & Neon', 300, true, C('#08161A', '#0F2329', '#E3F8F0', '#93B7AB', '#1D3A40', '#34D399', '#123A33', '#A7F3D0', '#0F2329', '#052E22'), 'waves', ['#34D399', '#22D3EE', '#A78BFA']),
    T('vulkanik', 'Vulkanik', 'Gelap & Neon', 300, true, C('#170D0B', '#241512', '#FBEAE3', '#C3A398', '#3D2520', '#FB923C', '#3D2016', '#FED7AA', '#241512', '#2A1206'), 'zigzag', ['#F97316', '#EF4444', '#FACC15']),
    // Spesial
    T('batik', 'Batik', 'Spesial', 350, false, C('#F4ECDD', '#FFF9EF', '#2A160B', '#6B5140', '#E6D5BC', '#7C2D12', '#F3E1CC', '#7C2D12', '#FBF3E6'), 'batik', ['#7C2D12', '#B45309', '#1E3A8A'], 'vulkanik'),
    T('kopi', 'Kopi', 'Spesial', 350, false, C('#EEE3D8', '#FAF5EF', '#2B1D14', '#655244', '#DECDBD', '#6F4E37', '#EEDFD0', '#4A2F1E'), 'beans', ['#6F4E37', '#C08B5C', '#F5DEB3'], 'vulkanik'),
    T('permen', 'Permen', 'Spesial', 400, false, C('#FFF0FA', '#FFFFFF', '#3D0E1F', '#7A4A5C', '#F8D3E6', '#BE123C', '#FFE4EE', '#881337'), 'candy', ['#E11D48', '#F472B6', '#38BDF8', '#FACC15'], 'arcade'),
    T('retro', 'Retro 8-bit', 'Spesial', 450, true, C('#1E1E2E', '#2A2A40', '#F5F5DC', '#B9B9A0', '#3F3F5A', '#FACC15', '#3E3A22', '#FEF08A', '#2A2A40', '#1E1E2E'), 'pixels', ['#FACC15', '#22C55E', '#EF4444', '#3B82F6']),
    T('kontras', 'Kontras Tinggi', 'Spesial', 0, false, C('#FFFFFF', '#FFFFFF', '#000000', '#1F1F1F', '#000000', '#0000CC', '#E6E6FF', '#00007A'), 'none', ['#0000CC', '#000000', '#FFCC00'], 'tengah-malam'),
    T('buta-warna', 'Ramah Buta Warna', 'Spesial', 0, false, C('#F7F7F2', '#FFFFFF', '#111111', '#4D4D4D', '#DADAD2', '#0072B2', '#DCEEF8', '#003F63'), 'dots', ['#0072B2', '#E69F00', '#009E73', '#CC79A7'], 'tengah-malam')
  ];

  // Dunia tiap tema: huruf, gaya kartu, partikel latar, hiasan, suara, konfeti, sapaan.
  // cs: flat | glass | neon | wood | pixel | soft | ice | chalk | paper
  // fx: partikel bergerak di latar; scene: hiasan besar; snd: paket suara; cf: bentuk konfeti
  const W = (head, cs, rad, fx, scene, snd, cf, greet, noun, bgx, tags) => ({ head, cs, rad, fx, scene, snd, cf, greet, noun, bgx: bgx || null, tags });
  const WORLD = {
    'kertas': W('Space Grotesk', 'flat', 20, 'dust', null, 'soft', 'rect', 'Halaman baru, siap diisi ide.', 'bintang', null, ['Rapi & tenang', 'Debu kertas melayang']),
    'tinta': W('Space Grotesk', 'paper', 6, 'none', 'splash', 'soft', 'rect', 'Hitam di atas putih. Fokus penuh.', 'bintang', null, ['Garis tinta tegas', 'Cipratan tinta']),
    'kayu': W('Fredoka', 'wood', 16, 'dust', null, 'wood', 'leaf', 'Meja kayu sudah siap. Ayo main.', 'bintang', 'linear-gradient(180deg,#EFE4D2,#E6D3B6)', ['Kartu papan kayu', 'Bunyi ketukan kayu']),
    'batu-tulis': W('Fredoka', 'chalk', 14, 'chalk', null, 'soft', 'rect', 'Papan tulis bersih. Saatnya berhitung.', 'bintang', null, ['Garis kapur', 'Debu kapur']),
    'koran': W('Space Grotesk', 'paper', 4, 'none', null, 'soft', 'rect', 'Berita hari ini: kamu jago logika.', 'bintang', null, ['Gaya koran', 'Garis ganda']),
    'monokrom': W('Space Grotesk', 'flat', 12, 'dust', null, 'soft', 'rect', 'Tanpa warna, tanpa gangguan.', 'bintang', null, ['Abu-abu tenang']),
    'hutan': W('Fredoka', 'wood', 18, 'fireflies', 'hills', 'wood', 'leaf', 'Selamat datang di pondok hutan!', 'daun', 'linear-gradient(180deg,#CFE8C9 0%,#E6F2DF 40%,#F1F6EA 100%)', ['Kunang-kunang', 'Bukit & daun', 'Kartu kayu', 'Konfeti daun']),
    'laut': W('Fredoka', 'glass', 22, 'bubbles', 'waves', 'water', 'bubble', 'Ombak tenang, otak segar.', 'mutiara', 'linear-gradient(180deg,#BAE6FD 0%,#E0F7FF 38%,#F0FBFF 60%,#CFEFFB 100%)', ['Ombak bergerak', 'Gelembung naik', 'Ikan berenang', 'Bunyi air']),
    'senja': W('Fredoka', 'soft', 22, 'sparkles', 'sun', 'bell', 'star', 'Langit jingga, waktunya santai.', 'cahaya', 'linear-gradient(180deg,#FDBA74 0%,#FDE2CF 35%,#FDEEE4 70%)', ['Matahari terbenam', 'Kilau senja']),
    'gurun': W('Fredoka', 'wood', 14, 'dust', 'dunes', 'wood', 'rect', 'Petualangan di padang pasir dimulai.', 'koin', 'linear-gradient(180deg,#FDE7C2 0%,#F6EBD9 50%)', ['Bukit pasir', 'Debu pasir']),
    'salju': W('Nunito', 'ice', 24, 'snow', 'snowman', 'bell', 'snow', 'Hari bersalju. Hangatkan otak dengan puzzle.', 'kepingan salju', 'linear-gradient(180deg,#DCEBFA 0%,#EEF4FB 50%,#FFFFFF 100%)', ['Salju turun', 'Manusia salju', 'Kartu es', 'Konfeti salju']),
    'musim-gugur': W('Fredoka', 'wood', 18, 'leaves', 'hills2', 'wood', 'leaf', 'Daun berguguran, pikiran makin jernih.', 'daun', 'linear-gradient(180deg,#FBD7B5 0%,#F8E9DC 45%)', ['Daun berguguran', 'Bukit oranye']),
    'sakura': W('Nunito', 'soft', 28, 'petals', 'branch', 'bell', 'petal', 'Musim semi yang tenang. Pilih puzzle santaimu.', 'kelopak', 'linear-gradient(180deg,#FFE4EC 0%,#FFF4F7 45%,#FFF9FB 100%)', ['Kelopak jatuh', 'Dahan sakura', 'Kartu lembut', 'Konfeti kelopak']),
    'mint': W('Nunito', 'soft', 26, 'bubbles', null, 'water', 'bubble', 'Segar seperti daun mint.', 'bintang', 'linear-gradient(180deg,#D1FAE5 0%,#ECFAF4 50%)', ['Gelembung segar']),
    'lavender': W('Nunito', 'soft', 26, 'sparkles', null, 'bell', 'star', 'Tenang dan wangi. Ayo berpikir pelan-pelan.', 'bintang', 'linear-gradient(180deg,#E9E2FF 0%,#F3F0FF 50%)', ['Kilau ungu']),
    'peach': W('Nunito', 'soft', 26, 'bubbles', null, 'bell', 'bubble', 'Manis seperti buah persik.', 'bintang', 'linear-gradient(180deg,#FFE3D3 0%,#FFF2EA 50%)', ['Gelembung lembut']),
    'langit': W('Nunito', 'soft', 24, 'clouds', 'sun2', 'bell', 'rect', 'Langit cerah, ide melayang tinggi.', 'bintang', 'linear-gradient(180deg,#BFE3FB 0%,#EEF6FF 55%)', ['Awan berarak', 'Matahari cerah']),
    'lemon': W('Nunito', 'soft', 24, 'sparkles', null, 'bell', 'star', 'Asam segar, semangat penuh.', 'bintang', 'linear-gradient(180deg,#FEF3C7 0%,#FEFBE8 50%)', ['Kilau kuning']),
    'galaksi': W('Space Grotesk', 'glass', 20, 'stars', 'planet', 'soft', 'star', 'Malam berbintang. Siap berpikir sampai bulan?', 'bintang', 'radial-gradient(1200px 600px at 80% -10%,#3B2A7A 0%,transparent 60%),radial-gradient(900px 500px at 0% 100%,#1E3A8A 0%,transparent 55%),#0B0B1E', ['Bintang berkelip', 'Bintang jatuh', 'Planet bercincin', 'Konfeti bintang']),
    'cyber': W('Space Grotesk', 'neon', 10, 'rain', 'skyline', 'chip', 'rect', 'Sistem siap. Jalankan otakmu.', 'kredit', 'linear-gradient(180deg,#061018 0%,#0A0F14 60%)', ['Hujan kode', 'Kota neon', 'Kartu neon']),
    'arcade': W('Press Start 2P', 'pixel', 0, 'pixels', 'alien', 'chip', 'pixel', 'INSERT COIN!', 'koin', null, ['Huruf piksel', 'Alien 8-bit', 'Bunyi chiptune']),
    'tengah-malam': W('Space Grotesk', 'glass', 20, 'stars', 'moon', 'soft', 'star', 'Bulan menemani. Satu puzzle lagi?', 'bintang', 'radial-gradient(900px 500px at 85% 0%,#1E3A8A 0%,transparent 60%),#0B1220', ['Bulan purnama', 'Bintang berkelip']),
    'aurora': W('Space Grotesk', 'glass', 22, 'stars', 'aurora', 'bell', 'star', 'Cahaya utara menari di langit.', 'bintang', 'linear-gradient(180deg,#05211F 0%,#08161A 60%)', ['Aurora menari', 'Bintang berkelip']),
    'vulkanik': W('Space Grotesk', 'neon', 16, 'embers', 'volcano', 'chip', 'rect', 'Panas! Otak siap meletus.', 'bara', 'linear-gradient(180deg,#2A0F08 0%,#170D0B 60%)', ['Bara beterbangan', 'Gunung berapi']),
    'batik': W('Fredoka', 'paper', 14, 'dust', 'kawung', 'wood', 'petal', 'Motif warisan, logika masa kini.', 'bintang', null, ['Motif kawung', 'Kartu klasik']),
    'kopi': W('Fredoka', 'wood', 18, 'steam', 'cup', 'wood', 'rect', 'Kopi siap. Waktunya fokus.', 'cangkir', 'linear-gradient(180deg,#E7D6C4 0%,#EEE3D8 50%)', ['Uap kopi', 'Cangkir hangat']),
    'permen': W('Fredoka', 'soft', 28, 'candy', null, 'bell', 'bubble', 'Manis-manis, tapi otak tetap tajam!', 'permen', 'linear-gradient(180deg,#FFD6F0 0%,#FFF0FA 50%)', ['Permen berjatuhan', 'Warna ceria']),
    'retro': W('Press Start 2P', 'pixel', 0, 'pixels', 'alien', 'chip', 'pixel', 'PLAYER 1 SIAP?', 'koin', null, ['Huruf piksel', 'Layar CRT', 'Alien 8-bit', 'Bunyi chiptune']),
    'kontras': W('Space Grotesk', 'paper', 8, 'none', null, 'soft', 'rect', 'Jelas dan tegas untuk mata.', 'bintang', null, ['Kontras tinggi', 'Tanpa animasi latar']),
    'buta-warna': W('Space Grotesk', 'flat', 16, 'none', null, 'soft', 'rect', 'Warna yang mudah dibedakan semua mata.', 'bintang', null, ['Palet aman buta warna'])
  };
  THEMES.forEach((t) => { t.w = WORLD[t.id]; });
  const GROUPS = ['Klasik', 'Alam', 'Pastel', 'Gelap & Neon', 'Spesial'];

  // Ornamen latar: SVG kecil yang diulang, sangat samar.
  function ornament(kind, color) {
    const c = encodeURIComponent(color);
    let body = '', s = 160;
    switch (kind) {
      case 'grid': body = `<path d='M0 40H160M0 80H160M0 120H160M40 0V160M80 0V160M120 0V160' stroke='${c}' stroke-width='1'/>`; break;
      case 'lines': body = `<path d='M0 30H160M0 70H160M0 110H160M0 150H160' stroke='${c}' stroke-width='1'/>`; break;
      case 'dots': body = `<circle cx='20' cy='20' r='3' fill='${c}'/><circle cx='100' cy='60' r='3' fill='${c}'/><circle cx='50' cy='120' r='3' fill='${c}'/><circle cx='140' cy='140' r='3' fill='${c}'/>`; break;
      case 'leaves': body = `<path d='M30 40c20-20 40-10 40 10-20 10-35 5-40-10zM120 110c-20-20-40-10-40 10 20 10 35 5 40-10z' fill='${c}'/>`; break;
      case 'waves': body = `<path d='M0 50q20-14 40 0t40 0 40 0 40 0M0 120q20-14 40 0t40 0 40 0 40 0' fill='none' stroke='${c}' stroke-width='3'/>`; break;
      case 'sun': body = `<circle cx='120' cy='40' r='18' fill='none' stroke='${c}' stroke-width='3'/><circle cx='40' cy='120' r='10' fill='${c}'/>`; break;
      case 'zigzag': body = `<path d='M0 60l20-16 20 16 20-16 20 16 20-16 20 16 20-16 20 16' fill='none' stroke='${c}' stroke-width='3'/>`; break;
      case 'snow': body = `<path d='M40 30v30M25 45h30M29 34l22 22M51 34 29 56M120 100v24M108 112h24' stroke='${c}' stroke-width='2.5' stroke-linecap='round'/>`; break;
      case 'petals': body = `<path d='M40 30c8 10 8 20 0 28-8-8-8-18 0-28zM120 100c8 10 8 20 0 28-8-8-8-18 0-28zM86 52c10-2 18 2 22 10-10 2-18-2-22-10z' fill='${c}'/>`; break;
      case 'circles': body = `<circle cx='40' cy='40' r='22' fill='none' stroke='${c}' stroke-width='3'/><circle cx='122' cy='118' r='14' fill='none' stroke='${c}' stroke-width='3'/>`; break;
      case 'stars': body = `<circle cx='20' cy='30' r='2' fill='${c}'/><circle cx='110' cy='20' r='1.5' fill='${c}'/><circle cx='70' cy='90' r='2.5' fill='${c}'/><circle cx='140' cy='130' r='2' fill='${c}'/><path d='M40 130l3 7 7 3-7 3-3 7-3-7-7-3 7-3z' fill='${c}'/>`; break;
      case 'clouds': body = `<path d='M30 60a14 14 0 0 1 26-6 12 12 0 1 1 6 22H30a8 8 0 0 1 0-16zM100 130a12 12 0 0 1 22-5 10 10 0 1 1 5 18h-27a7 7 0 0 1 0-13z' fill='${c}'/>`; break;
      case 'pixels': body = `<rect x='20' y='20' width='10' height='10' fill='${c}'/><rect x='30' y='30' width='10' height='10' fill='${c}'/><rect x='110' y='100' width='10' height='10' fill='${c}'/><rect x='120' y='110' width='10' height='10' fill='${c}'/><rect x='110' y='120' width='10' height='10' fill='${c}'/>`; break;
      case 'batik': body = `<path d='M80 20c20 0 30 20 20 40-10-10-30-10-40 0-10-20 0-40 20-40zM20 110c14 0 20 14 14 28-7-7-21-7-28 0-7-14 0-28 14-28zM140 110c14 0 20 14 14 28-7-7-21-7-28 0-7-14 0-28 14-28z' fill='none' stroke='${c}' stroke-width='2.5'/>`; break;
      case 'beans': body = `<ellipse cx='40' cy='40' rx='12' ry='17' fill='${c}' transform='rotate(30 40 40)'/><ellipse cx='120' cy='120' rx='12' ry='17' fill='${c}' transform='rotate(-30 120 120)'/>`; break;
      case 'candy': body = `<circle cx='40' cy='40' r='12' fill='none' stroke='${c}' stroke-width='5' stroke-dasharray='6 5'/><rect x='104' y='104' width='28' height='14' rx='7' fill='${c}'/>`; break;
      default: return 'none';
    }
    return `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='${s}' height='${s}' viewBox='0 0 ${s} ${s}'%3E${body.replace(/</g, '%3C').replace(/>/g, '%3E').replace(/#/g, '%23')}%3C/svg%3E")`;
  }

  root.ARENA_THEMES = { THEMES, GROUPS, ornament, byId: (id) => THEMES.find((t) => t.id === id) || THEMES[0] };
})(typeof self !== 'undefined' ? self : this);
