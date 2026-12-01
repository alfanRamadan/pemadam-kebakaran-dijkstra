$ErrorActionPreference = 'Stop'

$outputPath = Join-Path (Get-Location) 'Panduan Penggunaan dan Dijkstra.docx'
$tempPath = Join-Path $env:TEMP ('kupang-panduan-' + [guid]::NewGuid().ToString('N'))
$null = New-Item -ItemType Directory -Path $tempPath
$null = New-Item -ItemType Directory -Path (Join-Path $tempPath '_rels')
$null = New-Item -ItemType Directory -Path (Join-Path $tempPath 'word')
$null = New-Item -ItemType Directory -Path (Join-Path $tempPath 'word\_rels')

$script:Body = [System.Text.StringBuilder]::new()

function Escape-Xml([string]$Text) {
  return [System.Security.SecurityElement]::Escape($Text)
}

function Add-Paragraph([string]$Text, [string]$Style = 'Normal') {
  $safe = Escape-Xml $Text
  $null = $script:Body.Append('<w:p><w:pPr><w:pStyle w:val="' + $Style + '"/></w:pPr><w:r><w:t xml:space="preserve">' + $safe + '</w:t></w:r></w:p>')
}

function Add-Heading([string]$Text, [int]$Level = 1) {
  Add-Paragraph $Text ('Heading' + $Level)
}

function Add-List([string[]]$Items) {
  foreach ($item in $Items) {
    Add-Paragraph ('• ' + $item) 'ListItem'
  }
}

function Add-Table([object[]]$Rows) {
  $null = $script:Body.Append('<w:tbl><w:tblPr><w:tblBorders><w:top w:val="single" w:sz="5" w:color="CBD5E1"/><w:left w:val="single" w:sz="5" w:color="CBD5E1"/><w:bottom w:val="single" w:sz="5" w:color="CBD5E1"/><w:right w:val="single" w:sz="5" w:color="CBD5E1"/><w:insideH w:val="single" w:sz="5" w:color="CBD5E1"/><w:insideV w:val="single" w:sz="5" w:color="CBD5E1"/></w:tblBorders><w:tblCellMar><w:top w:w="90" w:type="dxa"/><w:left w:w="100" w:type="dxa"/><w:bottom w:w="90" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tblCellMar></w:tblPr>')
  $rowNumber = 0
  foreach ($row in $Rows) {
    $null = $script:Body.Append('<w:tr>')
    foreach ($cell in $row) {
      $safe = Escape-Xml ([string]$cell)
      if ($rowNumber -eq 0) {
        $null = $script:Body.Append('<w:tc><w:tcPr><w:shd w:fill="1B365D"/></w:tcPr><w:p><w:pPr><w:pStyle w:val="TableHeader"/></w:pPr><w:r><w:t xml:space="preserve">' + $safe + '</w:t></w:r></w:p></w:tc>')
      } else {
        $null = $script:Body.Append('<w:tc><w:p><w:pPr><w:pStyle w:val="TableText"/></w:pPr><w:r><w:t xml:space="preserve">' + $safe + '</w:t></w:r></w:p></w:tc>')
      }
    }
    $null = $script:Body.Append('</w:tr>')
    $rowNumber++
  }
  $null = $script:Body.Append('</w:tbl>')
  Add-Paragraph '' 'Normal'
}

Add-Paragraph 'PANDUAN PENGGUNAAN APLIKASI' 'Title'
Add-Paragraph 'Sistem Analisis Rute Pemadam Kebakaran Kota Kupang' 'Subtitle'
Add-Paragraph 'Cara menggunakan aplikasi, membaca hasil rute, memahami estimasi 30–60 km/jam, dan menemukan implementasi algoritma Dijkstra.' 'Normal'
Add-Paragraph 'Panduan pemula • Disusun berdasarkan struktur aplikasi dan data yang tersedia' 'Caption'
Add-Heading 'Tujuan panduan', 1
Add-Paragraph 'Dokumen ini menjelaskan langkah penggunaan aplikasi dari sudut pandang pengguna, arti angka dan warna di layar, serta cara kerja Dijkstra di dalam kode. Nama algoritmanya dieja Dijkstra (bukan “Djikstra”).'
Add-Paragraph 'Penting: aplikasi ini adalah alat analisis dan simulasi berbasis graf. Hasilnya bukan navigasi kendaraan langsung, bukan informasi lalu lintas waktu nyata, dan tidak menggantikan keputusan petugas atau peta operasional resmi.'

Add-Heading 'Ringkasan sangat singkat', 1
Add-List @(
  'Di menu Beranda, tekan “Mulai” untuk membuka aplikasi (menu lain berisi tentang aplikasi, pembuat web, dan penjelasan singkat).',
  'Pilih kelurahan tujuan (51 kelurahan, dikelompokkan per kecamatan), misalnya Oesapa.',
  'Pilih kecepatan skenario (30, 40, 50, atau 60 km/jam).',
  'Baca jarak dan urutan simpul/koridor; klik “Pusatkan Rute di Peta” jika perlu.',
  'Gunakan tabel untuk membandingkan semua 51 kelurahan, atau “Trace Algoritma” untuk melihat langkah Dijkstra langsung di peta.',
  'Jarak rute dipilih oleh Dijkstra. Kecepatan hanya mengubah estimasi waktu, bukan jalur.'
)

Add-Heading '1. Membuka aplikasi', 1
Add-Paragraph 'Di dalam folder proyek, buka index.html menggunakan peramban modern seperti Chrome, Edge, atau Firefox. Jika peta tidak tampil saat file dibuka langsung, jalankan folder melalui server lokal statis (misalnya ekstensi Live Server di editor), lalu buka alamat localhost yang diberikan server. Tidak perlu memasang paket aplikasi untuk menjalankan logika dasarnya.'
Add-Paragraph 'Saat aplikasi dibuka, halaman Beranda tampil lebih dulu dengan empat tombol: Mulai (masuk ke aplikasi), Tentang Aplikasi (judul paper), Pembuat Web (anggota kelompok), dan Penjelasan Web (rekap data, algoritma, potongan kode inti, serta contoh satu data). Tombol Beranda di header membawa Anda kembali ke menu ini. Tampilan aplikasi memakai tema gelap; peta tetap berwarna normal.'
Add-Paragraph 'Peta dasarnya memakai Leaflet dan tile OpenStreetMap yang dimuat dari internet. Karena itu, tampilan peta dapat memerlukan koneksi internet. Bila pustaka peta gagal dimuat, panel analisis dan peta bisa tidak tampil seperti yang diharapkan.'

Add-Heading '2. Mengenali bagian layar', 1
Add-Paragraph 'Panel kiri (sidebar) berisi empat kartu bernomor yang dapat dilipat dengan mengeklik judulnya.'
Add-Table @(
  @('Bagian', 'Kegunaan'),
  @('1. Tujuan & Parameter', 'Memilih kelurahan (dikelompokkan per kecamatan), skenario kecepatan, dan memusatkan peta ke rute. Chip G = (52V, 113E) menunjukkan jumlah simpul dan ruas.'),
  @('2. Detail Rute Terpendek', 'Menampilkan pos asal, tujuan, jarak, waktu, urutan simpul, dan koridor. Catatan regulasi dapat dibuka/ditutup.'),
  @('3. Mode Posko', 'Membandingkan hasil dari pos faktual A dengan skenario pos kandidat.'),
  @('4. Ringkasan Cakupan', 'Jumlah dan persentase kelurahan pada jarak ≤7,5 km atau >7,5 km.'),
  @('Peta Penuh', 'Peta dengan simpul, ruas, bobot jarak, jangkauan jalan, dan rute terpilih.'),
  @('Peta + Rekapitulasi', 'Peta dan tabel 51 kelurahan. Tombol “Tabel Layar Penuh” menyembunyikan peta dan sidebar agar tabel selebar layar; “Tampilkan Peta” untuk kembali.'),
  @('Trace Algoritma', 'Peta dan panel trace. Pilihan tampilan: Graf + Tabel, Hanya Graf, atau Hanya Tabel.')
)
Add-Paragraph 'Pada layar kecil, gunakan navigasi cepat Peta, Pilih & Rute, Cakupan, Tabel, dan Trace untuk berpindah bagian. Pada layar lebar, tab tampilan berada di bagian atas.'

Add-Heading '3. Cara memilih dan membaca rute', 1
Add-Heading 'Langkah memilih tujuan', 2
Add-List @(
  'Buka menu Kelurahan Tujuan (dikelompokkan per kecamatan) dan pilih kelurahan yang ingin dianalisis. Oesapa adalah pilihan awal aplikasi.',
  'Cara lain: klik marker kelurahan di peta atau pilih baris/aksi “Lihat Rute” di tabel.',
  'Lihat kartu Detail Rute Terpendek. Bagian “Pos Asal Terdekat” menunjukkan pos aktif yang menghasilkan rute paling pendek.',
  'Baca “Urutan Simpul Terpendek” dari pos ke tujuan, lalu baca setiap item di “Koridor Jalan yang Dilalui”.',
  'Tekan “Pusatkan Rute di Peta” untuk memperbesar tampilan sekitar rute. “Reset Zoom” di peta menampilkan semua simpul.'
)
Add-Paragraph 'Contoh tujuan Oesapa pada mode faktual: A → B → E, yaitu Pos Damkar Pasir Panjang → simpul B (Kelapa Lima) → simpul E (Oesapa). Bobot A–B adalah 1,7 km dan B–E adalah 3,8 km, sehingga jumlahnya 5,5 km.'

Add-Heading 'Arti unsur peta', 2
Add-List @(
  'Marker A (merah, lebih besar) adalah Pos Damkar Pasir Panjang. Kode lain (B–J dan K11–K52) mewakili 51 kelurahan: titik hijau berarti dalam cakupan, titik merah berarti di luar cakupan.',
  'Garis jaringan menunjukkan hubungan (sisi) pada graf. Label seperti 1,7 km adalah bobot jarak sisi itu.',
  'Rute terpilih diberi sorotan. Warna inti hijau berarti jarak rute ≤7,5 km; kuning/jingga berarti >7,5 km.',
  'Area hijau transparan di sepanjang ruas (toggle “Jangkauan Jalan 7,5 km”) menunjukkan sejauh mana jarak jalan ≤7,5 km dapat dicapai dari pos aktif. Warnanya berhenti tepat di titik 7,5 km, yang bisa berada di tengah ruas.',
  'Toggle di toolbar peta: “Ruas Jalan” (sisi graf), “Bobot (km)” (label jarak), “Nama Kelurahan” (jika dimatikan, pin hanya menampilkan kode), dan “Hanya Titik & Warna” (simpul menjadi titik berwarna tanpa teks).',
  'Saat peta di-zoom keluar jauh, simpul otomatis menjadi titik berwarna. Kode muncul saat diperbesar; nama kelurahan dan label bobot muncul pada zoom dekat.',
  '“Sembunyikan Peta” menghilangkan peta dasar sehingga hanya graf yang tampil pada latar terang; “Tampilkan Peta” mengembalikannya.',
  'Klik garis untuk melihat nama koridor dan bobot. Klik marker kelurahan untuk menjadikannya tujuan.'
)
Add-Paragraph 'Catatan visual: garis sisi di peta digambar sebagai garis lurus antar-koordinat simpul. Nama koridor dan jaraknya berasal dari data graf, tetapi garis tersebut bukan jejak jalan berbelok yang presisi dan bukan petunjuk belokan demi belokan.'

Add-Heading 'Cara membaca tabel dan ringkasan', 2
Add-Paragraph 'Tabel merangkum seluruh 51 kelurahan berdasarkan jaringan yang sedang aktif. Kolom “Pos Asal” menunjukkan sumber rute, “Lintasan Terpendek” menunjukkan urutan ID simpul, “Jarak” adalah jumlah bobot sisi, dan “Est. Waktu” memakai kecepatan yang dipilih. Klik baris untuk menyorot rute kelurahan itu.'
Add-Paragraph '“Dalam Cakupan (≤7,5 km)” adalah klasifikasi berdasarkan jarak graf dari pos aktif terdekat, bukan sekadar jarak garis lurus pada peta. Persentase adalah jumlah kelurahan yang memenuhi ambang dibagi 51. Pada data saat ini, dengan pos A saja, 30 dari 51 kelurahan (58,8%) berada dalam cakupan dan 21 di luar.'

Add-Heading '4. Apa arti pilihan 30, 40, 50, dan 60 km/jam?', 1
Add-Paragraph 'Angka tersebut adalah asumsi kecepatan rata-rata armada untuk simulasi waktu, bukan kecepatan kendaraan yang dideteksi aplikasi. Label Padat, Rata-rata, Lancar, dan Prioritas hanya nama skenario. Aplikasi tidak membaca GPS, kemacetan, kondisi jalan, lampu lalu lintas, atau kecepatan sirene secara langsung.'
Add-Paragraph 'Rumus waktu perjalanan: waktu (menit) = jarak rute (km) ÷ kecepatan (km/jam) × 60 (angka 60 = 1 jam). Nilai dibulatkan satu angka desimal. Untuk total respons yang ditampilkan, aplikasi menambahkan 5 menit persiapan dan 5 menit gelar peralatan: total respons = 5 + waktu perjalanan + 5 menit.'
Add-Table @(
  @('Pilihan', 'Arti skenario', 'Kapan dipakai'),
  @('30 km/jam', 'Padat', 'Simulasi perjalanan lebih lambat.'),
  @('40 km/jam', 'Rata-rata; pilihan awal', 'Asumsi default aplikasi.'),
  @('50 km/jam', 'Lancar', 'Simulasi perjalanan lebih cepat.'),
  @('60 km/jam', 'Prioritas', 'Skenario paling cepat yang tersedia.')
)
Add-Paragraph 'Perubahan kecepatan hanya menghitung ulang waktu perjalanan dan total respons. Algoritma tetap memilih rute berdasarkan jarak kilometernya; mengganti 30 menjadi 60 km/jam tidak membuat jalur berubah.'
Add-Heading 'Contoh lengkap: Oesapa dari pos A', 2
Add-Paragraph 'Pada data aplikasi, rute Oesapa adalah A–B–E dengan total 1,7 + 3,8 = 5,5 km. Jarak ini ≤7,5 km sehingga masuk “Dalam Cakupan”. Estimasi berikut menggunakan jarak tersebut:'
Add-Table @(
  @('Kecepatan', 'Waktu perjalanan', 'Total respons (5 + perjalanan + 5)', 'Dibandingkan 15 menit'),
  @('30 km/jam', '11,0 menit', '21,0 menit', 'Melebihi'),
  @('40 km/jam', '8,3 menit', '18,3 menit', 'Melebihi'),
  @('50 km/jam', '6,6 menit', '16,6 menit', 'Melebihi'),
  @('60 km/jam', '5,5 menit', '15,5 menit', 'Melebihi')
)
Add-Paragraph 'Contoh ini menunjukkan dua ukuran yang berbeda: Oesapa masih masuk ambang jarak 7,5 km, tetapi pada asumsi kecepatan yang tersedia total respons contoh tetap lebih dari 15 menit. Status jarak bukan jaminan bahwa standar waktu terpenuhi.'
Add-Paragraph 'Catatan: angka 15 menit pada aplikasi dijelaskan sebagai 5 menit persiapan + 5 menit perjalanan + 5 menit gelar peralatan. Dengan demikian, label “Total respons” memasukkan komponen tetap 10 menit. Estimasi ini tetap model sederhana, bukan pengukuran waktu operasional nyata.'

Add-Paragraph 'Contoh yang terpenuhi: kelurahan Solor (rute A → Pasir Panjang → Fatubesi → Oeba → Merdeka → Solor, total 5,0 km) pada 60 km/jam. Waktu perjalanan t = (5,0 / 60) × 60 = 5,0 menit; total respons = 5 + 5,0 + 5 = 15,0 menit, sehingga memenuhi batas 15 menit. Contoh ini juga tampil di menu Beranda › Penjelasan Web.'

Add-Heading '5. Mode satu pos dan simulasi multi-pos', 1
Add-Paragraph 'Mode “Faktual (1 Posko)” menghitung dari pos aktif A (Pasir Panjang). Mode “Simulasi Multi-Posko” menjalankan Dijkstra dari beberapa simpul sekaligus dan memilih asal dengan jarak terpendek untuk tiap tujuan.'
Add-List @(
  'Klik Faktual (1 Posko) untuk kembali ke sumber A saja.',
  'Klik Simulasi Multi-Posko. Jika sebelumnya hanya A aktif, aplikasi mengaktifkan A dan I (Alak) sebagai contoh awal.',
  'Centang atau hapus centang kandidat pada daftar. Minimal satu sumber harus tetap aktif.',
  'Preset “+ Pos Alak (I)” mengatur sumber A dan I.',
  'Preset “+ Oesapa (E) & Alak (I)” mengatur sumber A, E, dan I.',
  'Preset “Reset ke A” mengatur sumber kembali ke A.'
)
Add-Paragraph 'Huruf kandidat adalah titik/simpul simulasi yang kebetulan berlokasi pada kelurahan tertentu. Mengaktifkannya tidak membuktikan bahwa pos pemadam sungguhan sudah dibangun di lokasi tersebut. Gunakan mode ini untuk membandingkan dampak hipotetis terhadap cakupan.'

Add-Heading '6. Menonton Trace Dijkstra', 1
Add-List @(
  'Tekan “Inspeksi Trace Dijkstra” atau buka tab Trace Algoritma. Peta tetap tampil sehingga jalannya algoritma terlihat langsung pada graf.',
  'Pilih tampilan: Graf + Tabel (default), Hanya Graf (peta besar dengan kontrol dan banner langkah), atau Hanya Tabel (peta disembunyikan).',
  'Gunakan Awal, Mundur, Maju, dan Akhir untuk berpindah langkah; Putar Otomatis menampilkan langkah berurutan.',
  'Slider dapat digeser langsung ke nomor langkah. Trace diulang dari awal saat sumber pos diubah.',
  'Di peta: simpul yang sedang diekstrak berdenyut biru, simpul final dilingkari hijau, simpul dalam antrean dilingkari kuning. Garis biru adalah lintasan final, garis kuning putus-putus lintasan sementara, garis hijau tebal sisi yang berhasil direlaksasi, dan garis abu-abu bertitik sisi yang dievaluasi tetapi tidak lebih pendek. Nilai dist[] muncul di dekat simpul saat peta diperbesar.',
  'Baca banner langkah untuk mengetahui simpul yang diproses.',
  'Periksa Priority Queue (Binary Min-Heap): kandidat dengan jarak terkecil menjadi prioritas.',
  'Periksa Evaluasi Edge Relaxation: lihat jarak lama, jarak kandidat, dan apakah nilai diperbarui.',
  'Periksa tabel dist[], prev[], sourceStation[] untuk memahami jarak sementara/final, simpul sebelumnya, dan pos asal.'
)
Add-Paragraph 'Simbol ∞ berarti belum ada rute yang ditemukan pada tahap tersebut. “Diekstrak (Min)” adalah simpul dengan jarak terkecil yang sedang diproses; “Final (Settled)” berarti jarak terpendeknya sudah ditetapkan. Trace adalah rekaman visual jalannya algoritma, bukan animasi kendaraan di jalan.'

Add-Heading '7. Bagaimana Dijkstra diterapkan dalam kode?', 1
Add-Paragraph 'Implementasi berada terutama di js/dijkstra.js. Dijkstra adalah algoritma untuk mencari jarak minimum dari satu atau beberapa sumber ke simpul lain pada graf dengan bobot sisi non-negatif. Di sini setiap bobot adalah kilometer, sehingga kriteria yang diminimalkan adalah jumlah kilometer.'
Add-Table @(
  @('Berkas / fungsi', 'Perannya'),
  @('js/graph-data.js — GRAPH_DATA', 'Data utama simpul, koordinat, ruas, nama koridor, dan bobot.'),
  @('tools/build-data.js', 'Pembuat dataset: menggabungkan 51 kelurahan, koordinat OpenStreetMap, 15 ruas awal, dan ruas tambahan berjarak jalan OSRM.'),
  @('data/kupang_graph.json', 'Salinan dataset JSON yang diperiksa kesesuaiannya oleh tes.'),
  @('js/dijkstra.js — MinHeap', 'Antrean prioritas Binary Min-Heap; mengeluarkan kandidat dengan jarak terendah.'),
  @('js/dijkstra.js — buildAdjacencyList()', 'Membuat daftar tetangga dari sisi graf; setiap ruas dapat dilalui dua arah.'),
  @('js/dijkstra.js — runDijkstra()', 'Inisialisasi jarak, mengambil simpul minimum, dan melakukan relaksasi sisi.'),
  @('js/dijkstra.js — reconstructPath()', 'Menyusuri prev[] dari tujuan kembali ke sumber untuk membentuk rute.'),
  @('js/dijkstra.js — classifyCoverage()', 'Membandingkan jarak hasil dengan ambang 7,5 km.'),
  @('js/dijkstra.js — estimateTravelTime()', 'Menghitung estimasi menit dari jarak dan kecepatan pilihan.'),
  @('js/app.js — recomputeAndRender()', 'Memanggil mesin Dijkstra dan memperbarui detail, tabel, peta, dan trace.'),
  @('js/map.js — render()', 'Menggambar jaringan, bobot, marker, jangkauan jalan 7,5 km, dan rute terpilih.'),
  @('js/map.js — renderTrace()', 'Menggambar langkah trace (simpul diekstrak, final, antrean, sisi relaksasi) di atas graf.'),
  @('js/home.js', 'Menu Beranda dan isi Penjelasan Web (rekap data dan contoh dihitung dari data nyata).')
)
Add-Paragraph 'Urutan pemanggilan ringkas: app.js menjalankan runDijkstra(GRAPH_DATA, state.activeSources); hasilnya dipakai untuk tabel, detail, dan peta. Saat pengguna mengganti kecepatan, app.js menghitung ulang ringkasan waktunya, tetapi tidak menjalankan ulang Dijkstra karena jarak/rute tidak berubah.'
Add-Heading 'Model graf yang dipakai', 2
Add-Paragraph 'Graf pada dataset memiliki 52 simpul dan 113 sisi. Simpul A adalah pos Damkar faktual (Pasir Panjang); sisanya adalah 51 kelurahan di 6 kecamatan Kota Kupang (B–J dan K11–K52). Sisi mencatat simpul asal dan tujuan, nama koridor jalan, serta bobot kilometer. Graf dibangun dua arah: sisi A–B bisa dipakai A ke B maupun B ke A.'
Add-Paragraph 'Sumber data: daftar 51 kelurahan dari Wikipedia (kode Kemendagri 53.71); koordinat dari OpenStreetMap; 15 ruas awal dari Google Maps; ruas tambahan memakai jarak jalan OSRM (data OpenStreetMap) dengan nama koridor dari rute tersebut.'
Add-Paragraph 'Simpul mewakili lokasi penting, bukan setiap persimpangan. Sisi mewakili hubungan langsung antar-simpul. Karena modelnya disederhanakan, rute yang dihitung hanya dapat mengikuti ruas yang ada dalam dataset.'
Add-Heading 'Langkah algoritma dengan bahasa sederhana', 2
Add-List @(
  'Inisialisasi: jarak ke sumber = 0 km; jarak simpul lain = tak hingga; prev[] belum berisi pendahulu.',
  'Masukkan sumber ke Min-Heap. Pada multi-source, semua pos aktif dimasukkan dengan jarak awal 0.',
  'Ambil simpul yang memiliki jarak sementara terkecil. Jarak simpul yang sudah diselesaikan menjadi final.',
  'Untuk setiap tetangga v dari simpul u, hitung kandidat = dist[u] + bobot(u,v).',
  'Jika kandidat lebih kecil dari dist[v], perbarui dist[v], isi prev[v] = u, catat sumber pos, dan masukkan kandidat ke antrean.',
  'Ulangi sampai antrean kosong. Rekonstruksi prev[] menghasilkan urutan rute dari sumber ke tujuan.'
)
Add-Heading 'Contoh relaksasi untuk Oesapa', 2
Add-Paragraph 'Dari A, algoritma mula-mula melihat tetangga langsung: Pasir Panjang (K11) 0,1 km, Nefonaek (K17) 0,8 km, B (Kelapa Lima) 1,7 km, Fatululi (K48) 2,2 km, C 3,6 km, dan D 3,9 km. Simpul dengan jarak terkecil diproses lebih dulu. Ketika B diproses, sisi B–E berbobot 3,8 km memberi kandidat A–B–E = 1,7 + 3,8 = 5,5 km. Nilai ini menjadi jarak sementara E dengan prev[E] = B. Setelah kandidat-kandidat lain dibandingkan, rute terpendek yang direkonstruksi untuk E tetap A–B–E.'
Add-Paragraph 'Binary Min-Heap membantu memilih kandidat terkecil tanpa mengurutkan seluruh simpul setiap kali. Kode menyimpan jejak tiap tahap sehingga panel Trace dapat menampilkan perubahan antrean dan array.'
Add-Paragraph 'Kode menyebut kompleksitas O((V + E) log V), dengan V jumlah simpul dan E jumlah sisi. Untuk dataset kecil ini, angka waktu eksekusi yang tampak di layar biasanya sangat kecil dan merupakan waktu komputasi browser, bukan waktu respons pemadam.'

Add-Heading '8. Cara memahami array di panel Trace', 1
Add-Table @(
  @('Nama', 'Makna', 'Contoh pada tujuan E'),
  @('dist[v]', 'Jarak terbaik yang diketahui dari sumber ke simpul v.', 'dist[E] = 5,5 km setelah kandidat A–B–E ditemukan.'),
  @('prev[v]', 'Simpul sebelumnya pada rute terbaik menuju v.', 'prev[E] = B; prev[B] = A.'),
  @('sourceStation[v]', 'Sumber pos aktif yang menghasilkan jarak terbaik ke v.', 'Mode faktual: A. Mode multi: dapat A, E, atau I.'),
  @('Priority Queue', 'Kandidat simpul yang menunggu diproses, diurutkan menurut jarak.', 'Kandidat terdekat berada di depan/atas heap.'),
  @('Settled', 'Simpul yang jarak minimumnya sudah final.', 'Tidak diproses ulang sebagai kandidat yang lebih baik.')
)
Add-Paragraph 'Misalnya, untuk membentuk rute ke E, ikuti prev[E] = B, lalu prev[B] = A, lalu balik urutannya: A → B → E. Perhitungan rute dilakukan terpisah dari konversi kilometernya menjadi menit.'

Add-Heading '9. Batasan dan cara menafsirkan hasil', 1
Add-List @(
  'Jarak dan rute bergantung pada simpul, ruas, serta bobot di dataset aplikasi. Perubahan data akan mengubah hasil.',
  'Label kecepatan bukan data sensor atau kondisi jalan aktual; waktu tempuh hanyalah estimasi konstan sederhana.',
  'Polyline pada peta menghubungkan koordinat simpul dengan garis lurus, sehingga visualisasi tidak mengikuti bentuk jalan secara rinci.',
  'Aplikasi tidak mempertimbangkan kemacetan waktu nyata, larangan belok, jalan satu arah, kendaraan terhambat, atau perubahan kondisi darurat.',
  'Cakupan 7,5 km dihitung dari jarak jalan pada graf (bukan garis lurus). Area hijau “Jangkauan Jalan” digambar mengikuti garis lurus antar simpul, jadi bentuknya mengikuti graf, bukan lekuk jalan sebenarnya.',
  'Ruas tambahan memakai jarak jalan OSRM (OpenStreetMap) dan 15 ruas awal dari Google Maps; keduanya dapat sedikit berbeda dengan kondisi aktual.',
  'Koordinat kelurahan memakai titik pusat OpenStreetMap atau kantor lurah, bukan batas wilayah administratif.',
  'Pos kandidat pada mode multi adalah skenario. Status “dalam cakupan” bukan sertifikasi keselamatan ataupun jaminan waktu layanan.',
  'Pastikan sumber data jarak dan interpretasi standar operasional diverifikasi sebelum memakai keluaran untuk keputusan lapangan.'
)

Add-Heading '10. Berkas penting dan pengujian', 1
Add-Table @(
  @('Berkas', 'Keterangan'),
  @('index.html', 'Kerangka antarmuka: beranda, pilihan tujuan/kecepatan, peta, tabel, dan trace.'),
  @('js/home.js, css/home.css, bg.jpg', 'Menu Beranda (latar bg.jpg digelapkan) dan isi Penjelasan Web.'),
  @('tools/build-data.js', 'Skrip pembuat dataset graf (jalankan: node tools/build-data.js).'),
  @('js/app.js', 'Penghubung interaksi pengguna dengan mesin Dijkstra dan peta.'),
  @('js/dijkstra.js', 'Implementasi inti Min-Heap, Dijkstra, pembentukan rute, cakupan, waktu, dan ringkasan.'),
  @('js/graph-data.js', 'Dataset graf yang dimuat aplikasi.'),
  @('data/kupang_graph.json', 'Dataset JSON pembanding untuk integritas data.'),
  @('js/map.js', 'Penggambaran layer peta dan kontrol zoom/fokus rute.'),
  @('tests/dijkstra.test.js', 'Tes integritas dataset, heap, rute, cakupan, estimasi waktu, multi-source, dan trace.')
)
Add-Paragraph 'Pengujian yang tersedia dapat dijalankan dari folder proyek dengan perintah: node tests\dijkstra.test.js. Tes ini memeriksa 51 kelurahan di 6 kecamatan, sinkronisasi data JS dan JSON, hasil Dijkstra yang dibandingkan dengan Bellman-Ford (satu pos maupun banyak pos), ringkasan cakupan, estimasi waktu, dan kelengkapan trace. Lulusnya tes memverifikasi perilaku kode terhadap dataset lokal, bukan akurasi data lalu lintas atau kondisi jalan di dunia nyata.'

Add-Heading 'Glosarium', 1
Add-Table @(
  @('Istilah', 'Arti sederhana'),
  @('Graf', 'Model jaringan berisi simpul dan hubungan antarsimpul.'),
  @('Simpul (node/vertex)', 'Lokasi dalam model, misalnya pos atau kantor kelurahan.'),
  @('Sisi (edge)', 'Hubungan antar-dua simpul yang memiliki bobot kilometer.'),
  @('Bobot', 'Nilai jarak sisi yang dijumlahkan saat mencari rute.'),
  @('Relaksasi (edge relaxation)', 'Menguji apakah jalur melalui simpul sekarang memberi jarak lebih pendek.'),
  @('Min-Heap / Priority Queue', 'Struktur antrean yang memprioritaskan kandidat berjarak terkecil.'),
  @('Single-source', 'Pencarian jarak dari satu pos sumber.'),
  @('Multi-source', 'Pencarian jarak terdekat dari beberapa pos sumber sekaligus.'),
  @('dist[] / prev[]', 'Catatan jarak terbaik dan simpul pendahulu untuk membentuk rute.')
)
Add-Paragraph 'Dengan memahami perbedaan antara jarak (km), waktu estimasi (menit), dan cakupan (ambang 7,5 km), hasil utama aplikasi akan lebih mudah dibaca. Untuk rute contoh, lihat jarak dan daftar koridornya; untuk memahami proses pemilihannya, buka Trace Algoritma.'

$documentXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
  '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>' +
  $script:Body.ToString() +
  '<w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="900" w:right="900" w:bottom="900" w:left="900" w:header="450" w:footer="450" w:gutter="0"/></w:sectPr>' +
  '</w:body></w:document>'

$stylesXml = @'
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Aptos" w:hAnsi="Aptos"/><w:sz w:val="21"/><w:color w:val="243247"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="270" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>
  <w:style w:type="paragraph" w:styleId="Normal" w:default="1"><w:name w:val="Normal"/></w:style>
  <w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:rPr><w:rFonts w:ascii="Aptos Display" w:hAnsi="Aptos Display"/><w:b/><w:sz w:val="38"/><w:color w:val="1B365D"/></w:rPr><w:pPr><w:spacing w:after="160"/></w:pPr></w:style>
  <w:style w:type="paragraph" w:styleId="Subtitle"><w:name w:val="Subtitle"/><w:rPr><w:sz w:val="27"/><w:color w:val="15803D"/></w:rPr></w:style>
  <w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="260" w:after="110"/></w:pPr><w:rPr><w:b/><w:sz w:val="29"/><w:color w:val="1B365D"/></w:rPr></w:style>
  <w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="180" w:after="80"/></w:pPr><w:rPr><w:b/><w:sz w:val="23"/><w:color w:val="15803D"/></w:rPr></w:style>
  <w:style w:type="paragraph" w:styleId="ListItem"><w:name w:val="List Item"/><w:basedOn w:val="Normal"/><w:pPr><w:ind w:left="240" w:hanging="240"/><w:spacing w:after="70" w:line="250" w:lineRule="auto"/></w:pPr></w:style>
  <w:style w:type="paragraph" w:styleId="Caption"><w:name w:val="Caption"/><w:rPr><w:i/><w:sz w:val="18"/><w:color w:val="64748B"/></w:rPr></w:style>
  <w:style w:type="paragraph" w:styleId="TableHeader"><w:name w:val="Table Header"/><w:rPr><w:b/><w:sz w:val="18"/><w:color w:val="FFFFFF"/></w:rPr><w:pPr><w:spacing w:after="0" w:line="230" w:lineRule="auto"/></w:pPr></w:style>
  <w:style w:type="paragraph" w:styleId="TableText"><w:name w:val="Table Text"/><w:rPr><w:sz w:val="18"/></w:rPr><w:pPr><w:spacing w:after="0" w:line="230" w:lineRule="auto"/></w:pPr></w:style>
</w:styles>
'@

$contentTypesXml = @'
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
  <Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>
  <Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>
</Types>
'@

$rootRelsXml = @'
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/>
</Relationships>
'@

$wordRelsXml = @'
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>
'@

$coreXml = @'
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>Panduan Penggunaan dan Dijkstra</dc:title><dc:subject>Sistem Analisis Rute Pemadam Kebakaran Kota Kupang</dc:subject><dc:creator>OpenAI</dc:creator><cp:keywords>panduan, Dijkstra, pemadam kebakaran, Kupang</cp:keywords></cp:coreProperties>
'@

$appXml = @'
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties" xmlns:vt="http://schemas.openxmlformats.org/officeDocument/2006/docPropsVTypes"><Application>Microsoft Word</Application></Properties>
'@

try {
  [System.IO.File]::WriteAllText((Join-Path $tempPath '[Content_Types].xml'), $contentTypesXml, [System.Text.UTF8Encoding]::new($false))
  [System.IO.File]::WriteAllText((Join-Path $tempPath '_rels\.rels'), $rootRelsXml, [System.Text.UTF8Encoding]::new($false))
  [System.IO.File]::WriteAllText((Join-Path $tempPath 'word\document.xml'), $documentXml, [System.Text.UTF8Encoding]::new($false))
  [System.IO.File]::WriteAllText((Join-Path $tempPath 'word\styles.xml'), $stylesXml, [System.Text.UTF8Encoding]::new($false))
  [System.IO.File]::WriteAllText((Join-Path $tempPath 'word\_rels\document.xml.rels'), $wordRelsXml, [System.Text.UTF8Encoding]::new($false))
  $null = New-Item -ItemType Directory -Path (Join-Path $tempPath 'docProps')
  [System.IO.File]::WriteAllText((Join-Path $tempPath 'docProps\core.xml'), $coreXml, [System.Text.UTF8Encoding]::new($false))
  [System.IO.File]::WriteAllText((Join-Path $tempPath 'docProps\app.xml'), $appXml, [System.Text.UTF8Encoding]::new($false))

  if ([System.IO.File]::Exists($outputPath)) {
    [System.IO.File]::Delete($outputPath)
  }
  Add-Type -AssemblyName System.IO.Compression.FileSystem
  [System.IO.Compression.ZipFile]::CreateFromDirectory($tempPath, $outputPath)
  Write-Output "Created $outputPath"
} finally {
  Remove-Item -LiteralPath $tempPath -Recurse -Force
}
