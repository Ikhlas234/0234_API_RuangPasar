-- =====================================================================
-- RuangPasar - data awal (seed) PostgreSQL 16
-- Sesuai SRS RuangPasar v0.2 Bab 6: 1 akun ADMIN, 2 akun USER,
-- 21 berita lintas 7 kategori, dan 10 jurnal.
-- Jalankan setelah schema.sql.
--
-- Semua berita dan jurnal di bawah adalah contoh untuk demo aplikasi,
-- bukan berita sungguhan.
--
-- Akun demo (kata sandi disimpan sebagai hash bcrypt 10 salt rounds):
--   ADMIN  nadia.redaksi@mail.com      kata sandi: Redaksi2026
--   USER   dimas.pratama@mail.com      kata sandi: Pembaca2026
--   USER   rina.lestari@mail.com       kata sandi: Pembaca2026
-- =====================================================================

-- ---------------------------------------------------------------------
-- Akun pengguna
-- ---------------------------------------------------------------------
INSERT INTO users (nama_lengkap, email, password_hash, auth_provider, role, interests) VALUES
    ('Nadia Putri', 'nadia.redaksi@mail.com', '$2b$10$zKPugqrP/usut0Gm/TV1gOZVyVem8I/MUUJ3JVbWdN4SPU0Szt7QG', 'EMAIL', 'ADMIN', 'SAHAM_IDX,EKONOMI_MAKRO'),
    ('Dimas Pratama', 'dimas.pratama@mail.com', '$2b$10$w.hMb3ZVSXc1UZbtUjc4suCel9J3TwXC4nZQKZ2E55Nuwjq5IoCFW', 'EMAIL', 'USER', 'SAHAM_IDX,KRIPTO_WEB3,EKONOMI_MAKRO'),
    ('Rina Lestari', 'rina.lestari@mail.com', '$2b$10$bRHKgMOCqfxMxiKatVNOnOxESrGKBeb.i0kBdl769Dhm96Tc.hoZW', 'EMAIL', 'USER', 'REKSADANA,EDUKASI,PERBANKAN');

-- ---------------------------------------------------------------------
-- Berita pasar (ditulis oleh ADMIN Nadia Putri)
-- read_minutes = pembulatan ke atas (jumlah kata isi / 200), sesuai REQ-23
-- ---------------------------------------------------------------------
INSERT INTO news_articles (title, category, tag_label, summary, content, read_minutes, is_featured, created_by, created_at, updated_at) VALUES
    ('IHSG Ditutup Naik 0,8% Dipimpin Sektor Perbankan', 'SAHAM_IDX', 'Perbankan',
     'Indeks Harga Saham Gabungan menguat pada penutupan perdagangan dengan saham-saham bank besar sebagai penopang utama.',
     'Indeks Harga Saham Gabungan (IHSG) ditutup menguat 0,8% pada akhir sesi perdagangan. Kenaikan terutama ditopang oleh saham-saham sektor perbankan yang memiliki bobot besar dalam perhitungan indeks. Ketika saham berkapitalisasi besar naik, pengaruhnya terhadap indeks juga lebih terasa dibanding saham berkapitalisasi kecil. Pelaku pasar mencermati laporan kinerja kuartalan bank yang dinilai stabil. Bagi investor pemula, pergerakan satu hari belum cukup untuk menilai arah pasar; perhatikan tren beberapa pekan dan faktor fundamental perusahaan sebelum mengambil keputusan.',
     1, FALSE, (SELECT id_user FROM users WHERE email = 'nadia.redaksi@mail.com'), now() - interval '12 minutes', now() - interval '12 minutes'),
    ('Mengenal Tahapan Penawaran Umum Perdana Saham di Bursa', 'SAHAM_IDX', 'IPO',
     'Sebelum saham sebuah perusahaan bisa dibeli di bursa, perusahaan harus melalui tahapan penawaran umum perdana atau IPO.',
     'Penawaran umum perdana atau Initial Public Offering (IPO) adalah proses ketika perusahaan menjual sahamnya kepada publik untuk pertama kali. Tahapannya dimulai dari persiapan dokumen dan penunjukan penjamin emisi, dilanjutkan pernyataan pendaftaran ke regulator, masa penawaran awal (book building), penawaran umum, penjatahan, hingga pencatatan saham di bursa. Calon investor dapat membaca prospektus untuk memahami bisnis, kondisi keuangan, dan rencana penggunaan dana hasil IPO. Membaca prospektus dengan teliti membantu investor menilai risiko sebelum ikut memesan saham.',
     1, FALSE, (SELECT id_user FROM users WHERE email = 'nadia.redaksi@mail.com'), now() - interval '3 hours', now() - interval '3 hours'),
    ('Apa Itu Cum Date dan Ex Date dalam Pembagian Dividen', 'SAHAM_IDX', 'Dividen',
     'Dua tanggal penting ini menentukan apakah seorang investor berhak menerima dividen tunai dari emiten.',
     'Saat emiten membagikan dividen, ada beberapa tanggal yang perlu dipahami. Cum date adalah hari terakhir investor membeli saham di pasar reguler agar tercatat berhak menerima dividen. Ex date adalah hari ketika saham sudah tidak lagi membawa hak dividen, sehingga pembeli pada tanggal ini tidak akan menerimanya. Setelah itu ada recording date untuk pencatatan pemegang saham dan payment date ketika dividen dibayarkan. Harga saham biasanya menyesuaikan pada ex date. Memahami urutan tanggal ini membantu investor tidak salah perhitungan.',
     1, FALSE, (SELECT id_user FROM users WHERE email = 'nadia.redaksi@mail.com'), now() - interval '2 days', now() - interval '2 days'),
    ('Bitcoin Bergerak Datar Jelang Keputusan Suku Bunga The Fed', 'KRIPTO_WEB3', 'Bitcoin',
     'Harga Bitcoin cenderung bergerak dalam rentang sempit karena pelaku pasar menunggu arah kebijakan suku bunga bank sentral Amerika Serikat.',
     'Harga Bitcoin bergerak relatif datar dalam beberapa sesi terakhir. Pelaku pasar aset kripto menahan diri menjelang pengumuman kebijakan suku bunga oleh bank sentral Amerika Serikat, The Federal Reserve. Keputusan suku bunga memengaruhi minat investor terhadap aset berisiko, termasuk kripto, karena berkaitan dengan biaya dana dan likuiditas global. Volatilitas kripto tetap tinggi sehingga pergerakan harga dapat berubah cepat setelah pengumuman. Pengguna sebaiknya memahami risiko dan hanya menggunakan dana yang siap menanggung kerugian.',
     1, FALSE, (SELECT id_user FROM users WHERE email = 'nadia.redaksi@mail.com'), now() - interval '25 minutes', now() - interval '25 minutes'),
    ('Perbedaan Dompet Kripto Custodial dan Non-Custodial', 'KRIPTO_WEB3', 'Dompet Digital',
     'Cara menyimpan aset kripto menentukan siapa yang memegang kunci privat dan seberapa besar tanggung jawab pengguna.',
     'Dompet kripto custodial dikelola oleh pihak ketiga seperti platform pedagang aset kripto, sehingga kunci privat disimpan oleh penyedia layanan. Pengguna cukup masuk dengan akun dan kata sandi. Sebaliknya, dompet non-custodial memberi kendali penuh kepada pengguna atas kunci privat dan frasa pemulihan. Kelebihannya, aset tidak bergantung pada pihak ketiga; kekurangannya, bila frasa pemulihan hilang, aset tidak dapat dipulihkan. Pilih jenis dompet sesuai kemampuan menjaga keamanan dan selalu aktifkan autentikasi dua langkah.',
     1, FALSE, (SELECT id_user FROM users WHERE email = 'nadia.redaksi@mail.com'), now() - interval '5 hours', now() - interval '5 hours'),
    ('Memahami Cara Kerja Blockchain dengan Bahasa Sederhana', 'KRIPTO_WEB3', 'Blockchain',
     'Blockchain adalah buku catatan digital bersama yang menjadi dasar teknologi aset kripto.',
     'Blockchain dapat dibayangkan sebagai buku catatan digital yang disalin ke banyak komputer. Setiap transaksi dikumpulkan dalam blok, lalu blok itu disambungkan ke blok sebelumnya sehingga membentuk rantai. Karena salinannya tersebar, data yang sudah tercatat sulit diubah tanpa persetujuan jaringan. Mekanisme konsensus seperti proof of work atau proof of stake menentukan siapa yang berhak menambah blok baru. Pemahaman dasar ini penting sebelum mempelajari aset kripto, kontrak pintar, dan aplikasi Web3.',
     1, FALSE, (SELECT id_user FROM users WHERE email = 'nadia.redaksi@mail.com'), now() - interval '3 days', now() - interval '3 days'),
    ('Memilih Jenis Reksadana Sesuai Tujuan Keuangan', 'REKSADANA', 'Pemula',
     'Reksadana pasar uang, pendapatan tetap, campuran, dan saham memiliki tingkat risiko dan jangka waktu ideal yang berbeda.',
     'Reksadana adalah wadah untuk menghimpun dana dari banyak investor yang kemudian dikelola oleh manajer investasi. Reksadana pasar uang cocok untuk tujuan jangka pendek karena risikonya relatif rendah. Reksadana pendapatan tetap banyak berisi obligasi dan cocok untuk jangka menengah. Reksadana campuran menggabungkan saham dan obligasi, sedangkan reksadana saham memiliki potensi imbal hasil dan risiko paling tinggi sehingga lebih sesuai untuk jangka panjang. Tentukan tujuan dan jangka waktu terlebih dulu sebelum memilih produk.',
     1, FALSE, (SELECT id_user FROM users WHERE email = 'nadia.redaksi@mail.com'), now() - interval '1 hours', now() - interval '1 hours'),
    ('Apa Itu Nilai Aktiva Bersih per Unit Reksadana', 'REKSADANA', 'NAB',
     'Nilai Aktiva Bersih per unit menjadi acuan harga saat investor membeli atau menjual unit reksadana.',
     'Nilai Aktiva Bersih (NAB) adalah total nilai aset reksadana dikurangi kewajibannya. NAB per unit diperoleh dengan membagi NAB dengan jumlah unit yang beredar, dan nilainya dihitung setiap hari bursa. Saat membeli reksadana, investor mendapatkan sejumlah unit sesuai NAB per unit pada hari transaksi. Kenaikan NAB per unit menunjukkan nilai investasi bertambah. Perhatikan juga biaya pembelian, penjualan, dan biaya pengelolaan karena ikut memengaruhi hasil akhir investasi.',
     1, FALSE, (SELECT id_user FROM users WHERE email = 'nadia.redaksi@mail.com'), now() - interval '1 days', now() - interval '1 days'),
    ('Diversifikasi Portofolio Lewat Reksadana Indeks', 'REKSADANA', 'Diversifikasi',
     'Reksadana indeks mengikuti komposisi suatu indeks sehingga investor mendapatkan diversifikasi dengan biaya yang umumnya lebih rendah.',
     'Reksadana indeks dikelola secara pasif dengan meniru komposisi indeks acuan, misalnya indeks saham berkapitalisasi besar. Karena tidak memilih saham secara aktif, biaya pengelolaannya biasanya lebih rendah. Investor memperoleh diversifikasi karena dananya tersebar ke banyak saham sekaligus. Kinerja reksadana indeks akan mendekati kinerja indeks acuannya, baik saat naik maupun turun. Produk ini sering dipilih investor pemula yang ingin berinvestasi rutin tanpa harus menganalisis setiap emiten.',
     1, FALSE, (SELECT id_user FROM users WHERE email = 'nadia.redaksi@mail.com'), now() - interval '4 days', now() - interval '4 days'),
    ('Rupiah Menguat ke Level 15.600 per Dolar AS Jelang Rilis Data Inflasi', 'EKONOMI_MAKRO', 'Rupiah',
     'Nilai tukar rupiah bergerak menguat terhadap dolar Amerika Serikat sementara pasar menantikan rilis data inflasi terbaru.',
     'Nilai tukar rupiah menguat ke kisaran 15.600 per dolar Amerika Serikat. Pelaku pasar menantikan rilis data inflasi yang akan menjadi bahan pertimbangan kebijakan moneter. Nilai tukar dipengaruhi oleh banyak faktor, antara lain selisih suku bunga, aliran modal asing, neraca perdagangan, dan sentimen global. Rupiah yang menguat dapat menurunkan biaya impor, sedangkan rupiah yang melemah dapat menguntungkan eksportir. Bagi pembaca, perubahan kurs sebaiknya dilihat bersama data ekonomi lain agar tidak menarik kesimpulan terlalu cepat.',
     1, FALSE, (SELECT id_user FROM users WHERE email = 'nadia.redaksi@mail.com'), now() - interval '40 minutes', now() - interval '40 minutes'),
    ('Mengapa Inflasi Penting bagi Investor Pemula', 'EKONOMI_MAKRO', 'Inflasi',
     'Inflasi menggerus daya beli uang sehingga investor perlu memperhitungkannya ketika menilai imbal hasil investasi.',
     'Inflasi adalah kenaikan harga barang dan jasa secara umum dalam periode tertentu. Ketika inflasi naik, uang yang sama hanya dapat membeli lebih sedikit barang. Karena itu imbal hasil investasi sebaiknya dibandingkan dengan tingkat inflasi, yang disebut imbal hasil riil. Inflasi juga memengaruhi keputusan bank sentral dalam menetapkan suku bunga, yang kemudian berdampak pada harga saham dan obligasi. Memahami inflasi membantu investor menentukan target imbal hasil yang realistis.',
     1, FALSE, (SELECT id_user FROM users WHERE email = 'nadia.redaksi@mail.com'), now() - interval '6 hours', now() - interval '6 hours'),
    ('Membaca Data Pertumbuhan Ekonomi Kuartalan', 'EKONOMI_MAKRO', 'PDB',
     'Produk Domestik Bruto menggambarkan besarnya aktivitas ekonomi dan menjadi salah satu indikator utama kesehatan ekonomi suatu negara.',
     'Produk Domestik Bruto (PDB) mengukur nilai seluruh barang dan jasa yang dihasilkan dalam suatu periode. Data PDB dirilis per kuartal dan biasanya dibandingkan dengan kuartal yang sama tahun sebelumnya (year on year) maupun kuartal sebelumnya (quarter to quarter). Komponen PDB meliputi konsumsi rumah tangga, investasi, belanja pemerintah, dan ekspor bersih. Pertumbuhan yang stabil umumnya mendukung kinerja perusahaan. Saat membaca data PDB, perhatikan komponen mana yang paling mendorong pertumbuhan.',
     1, FALSE, (SELECT id_user FROM users WHERE email = 'nadia.redaksi@mail.com'), now() - interval '5 days', now() - interval '5 days'),
    ('Bank Indonesia Tahan Suku Bunga Acuan', 'PERBANKAN', 'BI Rate',
     'Bank Indonesia mempertahankan suku bunga acuan untuk menjaga stabilitas nilai tukar dan inflasi tetap dalam sasaran.',
     'Bank Indonesia memutuskan mempertahankan suku bunga acuan dalam rapat dewan gubernur. Keputusan ini diambil untuk menjaga stabilitas nilai tukar rupiah serta memastikan inflasi tetap berada dalam kisaran sasaran. Suku bunga acuan menjadi patokan bagi bank dalam menetapkan bunga kredit dan simpanan. Ketika suku bunga ditahan, bunga kredit cenderung tidak banyak berubah dalam waktu dekat. Investor biasanya mencermati pernyataan bank sentral untuk membaca kemungkinan arah kebijakan berikutnya.',
     1, FALSE, (SELECT id_user FROM users WHERE email = 'nadia.redaksi@mail.com'), now() - interval '2 hours', now() - interval '2 hours'),
    ('Memahami Bunga Efektif dan Bunga Flat pada Kredit', 'PERBANKAN', 'Kredit',
     'Dua cara perhitungan bunga ini menghasilkan cicilan yang berbeda meski angka persentasenya terlihat sama.',
     'Pada bunga flat, bunga dihitung dari pokok pinjaman awal sepanjang masa kredit sehingga besar cicilan tetap setiap bulan. Pada bunga efektif, bunga dihitung dari sisa pokok pinjaman yang terus berkurang, sehingga porsi bunga mengecil seiring waktu. Akibatnya, persentase bunga flat yang terlihat kecil bisa setara dengan bunga efektif yang lebih besar. Sebelum mengajukan kredit, mintalah simulasi cicilan dan total biaya pinjaman agar dapat membandingkan penawaran secara adil.',
     1, FALSE, (SELECT id_user FROM users WHERE email = 'nadia.redaksi@mail.com'), now() - interval '1 days', now() - interval '1 days'),
    ('Cara Kerja Penjaminan Simpanan di Bank', 'PERBANKAN', 'Simpanan',
     'Lembaga penjamin simpanan melindungi dana nasabah bank hingga batas nilai tertentu dengan syarat yang perlu dipahami.',
     'Simpanan nasabah di bank dijamin oleh Lembaga Penjamin Simpanan (LPS) hingga batas nilai tertentu per nasabah per bank. Agar simpanan dijamin, data simpanan harus tercatat di bank, bunga yang diterima tidak melebihi tingkat bunga penjaminan, dan nasabah tidak menyebabkan bank bermasalah. Ketentuan ini membuat nasabah lebih tenang menyimpan dana. Nasabah tetap perlu memeriksa tingkat bunga simpanan yang ditawarkan agar tidak melebihi batas penjaminan.',
     1, FALSE, (SELECT id_user FROM users WHERE email = 'nadia.redaksi@mail.com'), now() - interval '6 days', now() - interval '6 days'),
    ('OJK Terbitkan Aturan Baru Penawaran Efek Bersifat Utang', 'REGULASI', 'OJK',
     'Otoritas Jasa Keuangan memperbarui ketentuan penawaran efek bersifat utang untuk memperkuat keterbukaan informasi kepada investor.',
     'Otoritas Jasa Keuangan (OJK) menerbitkan aturan baru terkait penawaran umum efek bersifat utang seperti obligasi dan sukuk. Pembaruan aturan bertujuan memperkuat keterbukaan informasi sehingga investor memperoleh gambaran yang lebih jelas tentang penerbit dan risiko efek. Penerbit diwajibkan menyampaikan informasi material secara tepat waktu. Bagi investor, aturan seperti ini membantu membandingkan produk dengan lebih adil. Selalu periksa apakah suatu produk investasi sudah terdaftar dan diawasi oleh otoritas yang berwenang.',
     1, FALSE, (SELECT id_user FROM users WHERE email = 'nadia.redaksi@mail.com'), now() - interval '2 hours', now() - interval '2 hours'),
    ('Ciri-Ciri Investasi Ilegal yang Perlu Diwaspadai', 'REGULASI', 'Investasi Ilegal',
     'Janji imbal hasil tinggi tanpa risiko adalah salah satu tanda utama penawaran investasi yang tidak berizin.',
     'Investasi ilegal sering menjanjikan imbal hasil tinggi dalam waktu singkat dan mengklaim tanpa risiko. Ciri lainnya adalah tidak memiliki izin dari otoritas, mengandalkan perekrutan anggota baru, dan mendesak calon korban untuk segera menyetor dana. Sebelum berinvestasi, periksa legalitas perusahaan dan produknya melalui kanal resmi otoritas. Pahami juga ke mana dana diinvestasikan dan bagaimana keuntungan dihasilkan. Jika penjelasannya tidak masuk akal, sebaiknya jangan ikut serta.',
     1, FALSE, (SELECT id_user FROM users WHERE email = 'nadia.redaksi@mail.com'), now() - interval '2 days', now() - interval '2 days'),
    ('Hak Konsumen Saat Menggunakan Layanan Jasa Keuangan', 'REGULASI', 'Perlindungan Konsumen',
     'Konsumen jasa keuangan berhak memperoleh informasi yang jelas dan mekanisme pengaduan ketika terjadi masalah.',
     'Konsumen jasa keuangan berhak mendapatkan informasi produk yang jelas, akurat, dan tidak menyesatkan, termasuk biaya dan risikonya. Penyedia layanan wajib menyediakan mekanisme pengaduan dan menyelesaikan keluhan dalam jangka waktu tertentu. Jika pengaduan tidak terselesaikan, konsumen dapat menempuh jalur penyelesaian sengketa yang tersedia. Simpan bukti transaksi dan komunikasi dengan penyedia layanan untuk memudahkan proses pengaduan.',
     1, FALSE, (SELECT id_user FROM users WHERE email = 'nadia.redaksi@mail.com'), now() - interval '4 days', now() - interval '4 days'),
    ('5 Cara Membaca Laporan Keuangan', 'EDUKASI', 'Laporan Keuangan',
     'Panduan singkat membaca laporan laba rugi, neraca, dan arus kas agar investor pemula dapat menilai kesehatan perusahaan.',
     'Laporan keuangan adalah sumber utama untuk menilai kondisi perusahaan. Pertama, baca laporan laba rugi untuk melihat pendapatan, beban, dan laba bersih. Kedua, periksa neraca untuk memahami aset, liabilitas, dan ekuitas. Ketiga, lihat laporan arus kas untuk mengetahui apakah perusahaan benar-benar menghasilkan kas dari kegiatan operasionalnya. Keempat, bandingkan angka dengan periode sebelumnya agar terlihat tren pertumbuhan. Kelima, hitung rasio sederhana seperti margin laba, rasio utang terhadap ekuitas, dan imbal hasil ekuitas. Dengan lima langkah ini, investor pemula dapat membaca laporan keuangan secara lebih terarah sebelum mengambil keputusan.',
     1, TRUE, (SELECT id_user FROM users WHERE email = 'nadia.redaksi@mail.com'), now() - interval '30 minutes', now() - interval '30 minutes'),
    ('Memahami Rasio P/E Sebelum Membaca Laporan Keuangan', 'EDUKASI', 'Valuasi',
     'Rasio harga terhadap laba membantu membandingkan mahal atau murahnya harga saham relatif terhadap laba perusahaan.',
     'Rasio Price to Earnings (P/E) dihitung dengan membagi harga saham dengan laba per saham. Angka ini menunjukkan berapa kali investor bersedia membayar untuk setiap rupiah laba perusahaan. Rasio P/E yang tinggi dapat berarti pasar memperkirakan pertumbuhan laba yang besar, tetapi juga bisa berarti harga sudah mahal. Bandingkan rasio P/E dengan perusahaan sejenis dalam sektor yang sama dan dengan rata-rata historisnya. Jangan menilai saham hanya dari satu rasio; gunakan bersama rasio lain dan analisis bisnis.',
     1, FALSE, (SELECT id_user FROM users WHERE email = 'nadia.redaksi@mail.com'), now() - interval '1 hours', now() - interval '1 hours'),
    ('Menentukan Profil Risiko Sebelum Mulai Berinvestasi', 'EDUKASI', 'Manajemen Risiko',
     'Profil risiko membantu investor memilih produk yang sesuai dengan tujuan, jangka waktu, dan kemampuan menanggung kerugian.',
     'Profil risiko menggambarkan seberapa besar kesiapan seseorang menghadapi naik turunnya nilai investasi. Secara umum profil risiko dibagi menjadi konservatif, moderat, dan agresif. Investor konservatif mengutamakan keamanan dana, investor moderat menerima sedikit fluktuasi demi imbal hasil lebih baik, sedangkan investor agresif siap menghadapi fluktuasi besar untuk potensi imbal hasil tinggi. Usia, penghasilan, tanggungan, dan tujuan keuangan ikut memengaruhi profil risiko. Kenali profil risiko sebelum memilih produk investasi.',
     1, FALSE, (SELECT id_user FROM users WHERE email = 'nadia.redaksi@mail.com'), now() - interval '3 days', now() - interval '3 days');

-- ---------------------------------------------------------------------
-- Jurnal analisis (ditulis oleh ADMIN Nadia Putri)
-- ---------------------------------------------------------------------
INSERT INTO analysis_journals (title, category, edition, summary, content, read_minutes, is_featured, created_by, created_at, updated_at) VALUES
    ('Dampak Kenaikan Harga Batu Bara terhadap Emiten Tambang', 'PASAR_MODAL', 'SIANG',
     'Analisis bagaimana perubahan harga komoditas batu bara memengaruhi pendapatan, margin, dan pergerakan saham emiten pertambangan.',
     'Harga batu bara merupakan faktor utama yang memengaruhi kinerja emiten pertambangan. Ketika harga jual rata-rata naik, pendapatan perusahaan cenderung meningkat, terutama bagi emiten yang sebagian besar produksinya dijual dengan harga pasar. Namun kenaikan pendapatan tidak selalu sebanding dengan kenaikan laba karena biaya produksi, royalti, dan biaya angkut juga dapat naik. Investor perlu memperhatikan strategi penjualan setiap emiten, misalnya porsi kontrak jangka panjang dibanding penjualan spot. Selain itu, permintaan dari negara tujuan ekspor dan kebijakan energi global memengaruhi keberlanjutan harga. Saham emiten tambang dikenal bersifat siklikal, sehingga penilaiannya sebaiknya mempertimbangkan siklus harga komoditas, bukan hanya kinerja satu kuartal. Dengan memahami faktor-faktor tersebut, pembaca dapat menilai apakah kenaikan harga komoditas benar-benar berdampak pada fundamental perusahaan.',
     1, TRUE, (SELECT id_user FROM users WHERE email = 'nadia.redaksi@mail.com'), now() - interval '2 hours', now() - interval '2 hours'),
    ('Mengenal Peran Investor Asing di Pasar Modal Indonesia', 'PASAR_MODAL', 'PAGI',
     'Aliran dana investor asing dapat memengaruhi pergerakan indeks dan likuiditas saham berkapitalisasi besar di bursa domestik.',
     'Investor asing memegang porsi signifikan pada saham-saham berkapitalisasi besar di bursa Indonesia. Ketika investor asing mencatatkan beli bersih (net buy), indeks cenderung terdorong naik, dan sebaliknya saat terjadi jual bersih (net sell). Arus dana asing dipengaruhi oleh suku bunga global, nilai tukar, serta persepsi risiko terhadap negara berkembang. Data transaksi asing dipublikasikan harian sehingga dapat dipantau oleh investor. Namun data ini sebaiknya tidak dijadikan satu-satunya dasar keputusan, karena investor asing juga memiliki strategi dan jangka waktu yang berbeda-beda. Kombinasikan data arus dana dengan analisis fundamental dan kondisi makroekonomi.',
     1, FALSE, (SELECT id_user FROM users WHERE email = 'nadia.redaksi@mail.com'), now() - interval '1 days', now() - interval '1 days'),
    ('Prospek Sektor Konsumer Menjelang Akhir Tahun', 'SAHAM_IDX', 'SORE',
     'Kajian faktor musiman, daya beli, dan biaya bahan baku yang memengaruhi kinerja emiten sektor barang konsumsi menjelang akhir tahun.',
     'Sektor barang konsumsi sering dianggap defensif karena produknya tetap dibutuhkan dalam berbagai kondisi ekonomi. Menjelang akhir tahun, permintaan biasanya meningkat karena musim liburan dan perayaan. Meski demikian, kinerja emiten konsumer juga dipengaruhi oleh daya beli masyarakat, harga bahan baku, dan nilai tukar untuk bahan baku impor. Kenaikan biaya bahan baku yang tidak dapat diteruskan ke harga jual akan menekan margin laba. Investor dapat memperhatikan pertumbuhan volume penjualan, kemampuan perusahaan menaikkan harga, dan efisiensi biaya. Analisis ini membantu memahami mengapa saham konsumer tidak selalu bergerak searah dengan musim penjualan.',
     1, FALSE, (SELECT id_user FROM users WHERE email = 'nadia.redaksi@mail.com'), now() - interval '6 hours', now() - interval '6 hours'),
    ('Membaca Kinerja Saham Perbankan dari Rasio Utamanya', 'SAHAM_IDX', 'PAGI',
     'Rasio seperti NIM, NPL, dan CAR membantu menilai profitabilitas, kualitas kredit, dan ketahanan modal bank yang sahamnya diperdagangkan di bursa.',
     'Saham perbankan memiliki bobot besar dalam indeks sehingga kinerjanya sering menjadi sorotan. Untuk menilai bank, investor dapat memperhatikan beberapa rasio utama. Net Interest Margin (NIM) menunjukkan selisih pendapatan bunga dan beban bunga terhadap aset produktif, sehingga menggambarkan profitabilitas inti. Non Performing Loan (NPL) menunjukkan porsi kredit bermasalah, yang mencerminkan kualitas penyaluran kredit. Capital Adequacy Ratio (CAR) menunjukkan kecukupan modal untuk menyerap risiko. Selain itu, pertumbuhan kredit dan dana pihak ketiga memperlihatkan kemampuan bank berekspansi. Membaca rasio-rasio ini bersama-sama memberi gambaran yang lebih utuh dibanding melihat laba saja.',
     1, FALSE, (SELECT id_user FROM users WHERE email = 'nadia.redaksi@mail.com'), now() - interval '3 days', now() - interval '3 days'),
    ('Siklus Halving Bitcoin dan Dampaknya terhadap Pasokan', 'KRIPTO_WEB3', 'SIANG',
     'Penjelasan mekanisme halving yang mengurangi imbalan penambang dan bagaimana hal itu memengaruhi laju pasokan Bitcoin baru.',
     'Halving adalah peristiwa yang terjadi kira-kira setiap empat tahun ketika imbalan penambang untuk setiap blok Bitcoin dipotong setengah. Mekanisme ini tertanam dalam protokol Bitcoin untuk membatasi jumlah total pasokan. Setelah halving, jumlah Bitcoin baru yang masuk ke peredaran berkurang, sementara permintaan dapat berubah sesuai kondisi pasar. Sebagian pelaku pasar mengaitkan halving dengan siklus harga, tetapi hubungan tersebut tidak pasti karena harga juga dipengaruhi likuiditas global, regulasi, dan sentimen. Penambang dengan biaya operasional tinggi dapat tertekan setelah halving. Memahami mekanisme ini membantu pembaca membedakan faktor pasokan dari faktor permintaan.',
     1, FALSE, (SELECT id_user FROM users WHERE email = 'nadia.redaksi@mail.com'), now() - interval '2 days', now() - interval '2 days'),
    ('Stablecoin: Fungsi, Jenis, dan Risikonya', 'KRIPTO_WEB3', 'SORE',
     'Stablecoin dirancang memiliki nilai stabil terhadap aset acuan, namun tetap memiliki risiko cadangan dan regulasi yang perlu dipahami.',
     'Stablecoin adalah aset kripto yang nilainya dipatok pada aset acuan, umumnya mata uang dolar Amerika Serikat. Fungsinya antara lain sebagai alat tukar di platform kripto dan tempat parkir dana saat pasar bergejolak. Berdasarkan mekanismenya, stablecoin dapat dijamin cadangan uang tunai dan surat berharga, dijamin aset kripto lain secara berlebih, atau dikendalikan algoritma. Risiko utamanya adalah ketidakjelasan cadangan, kegagalan mekanisme penjaga nilai, dan perubahan regulasi. Pengguna perlu memeriksa transparansi laporan cadangan penerbit sebelum menggunakan stablecoin.',
     1, FALSE, (SELECT id_user FROM users WHERE email = 'nadia.redaksi@mail.com'), now() - interval '5 days', now() - interval '5 days'),
    ('Membaca Arah Inflasi Indonesia di Awal 2027', 'EKONOMI_MAKRO', 'PAGI',
     'Tinjauan faktor yang memengaruhi inflasi, seperti harga pangan, energi, dan nilai tukar, serta cara membaca rilis data inflasi bulanan.',
     'Inflasi dipengaruhi oleh beberapa kelompok faktor. Harga pangan bergejolak dipengaruhi musim panen dan distribusi, harga yang diatur pemerintah seperti energi dipengaruhi kebijakan, sedangkan inflasi inti mencerminkan permintaan dan ekspektasi masyarakat. Nilai tukar juga memengaruhi harga barang impor. Saat membaca rilis inflasi bulanan, perhatikan inflasi tahunan, inflasi bulanan, dan inflasi inti secara bersamaan. Kenaikan inflasi inti yang berkelanjutan biasanya lebih diperhatikan bank sentral dibanding lonjakan harga pangan sesaat. Pemahaman ini membantu pembaca memperkirakan arah kebijakan suku bunga dan dampaknya ke pasar keuangan.',
     1, FALSE, (SELECT id_user FROM users WHERE email = 'nadia.redaksi@mail.com'), now() - interval '8 hours', now() - interval '8 hours'),
    ('Hubungan Suku Bunga, Obligasi, dan Saham', 'EKONOMI_MAKRO', 'SORE',
     'Perubahan suku bunga acuan memengaruhi harga obligasi dan valuasi saham melalui biaya dana dan tingkat diskonto.',
     'Suku bunga acuan menjadi salah satu variabel terpenting di pasar keuangan. Ketika suku bunga naik, harga obligasi yang sudah beredar cenderung turun karena investor dapat memperoleh kupon lebih tinggi dari obligasi baru. Bagi saham, suku bunga yang lebih tinggi meningkatkan biaya pinjaman perusahaan dan tingkat diskonto dalam valuasi, sehingga dapat menekan harga saham, terutama saham yang mengandalkan pertumbuhan jangka panjang. Sebaliknya, penurunan suku bunga cenderung mendukung harga obligasi dan saham. Hubungan ini tidak selalu berlaku seketika karena pasar sering sudah memperhitungkan ekspektasi kebijakan lebih dulu.',
     1, FALSE, (SELECT id_user FROM users WHERE email = 'nadia.redaksi@mail.com'), now() - interval '4 days', now() - interval '4 days'),
    ('Kecerdasan Buatan dan Belanja Modal Perusahaan Teknologi Global', 'TECH_GLOBAL', 'SIANG',
     'Perusahaan teknologi besar meningkatkan belanja modal untuk pusat data dan infrastruktur kecerdasan buatan; investor menimbang potensi dan risikonya.',
     'Perusahaan teknologi global terus meningkatkan belanja modal untuk membangun pusat data, membeli chip, dan mengembangkan layanan kecerdasan buatan. Belanja modal yang besar menunjukkan keyakinan terhadap permintaan jangka panjang, tetapi juga menekan arus kas bebas dalam jangka pendek. Investor menilai apakah investasi tersebut akan menghasilkan pendapatan baru yang sepadan. Indikator yang dapat diamati antara lain pertumbuhan pendapatan layanan cloud, margin operasional, dan rencana belanja modal yang diumumkan setiap kuartal. Pemasok chip dan infrastruktur juga ikut terdampak oleh siklus belanja ini.',
     1, FALSE, (SELECT id_user FROM users WHERE email = 'nadia.redaksi@mail.com'), now() - interval '1 days', now() - interval '1 days'),
    ('Memahami Siklus Industri Semikonduktor', 'TECH_GLOBAL', 'PAGI',
     'Industri semikonduktor bergerak dalam siklus permintaan dan pasokan yang memengaruhi harga chip serta kinerja perusahaan pembuatnya.',
     'Industri semikonduktor dikenal memiliki siklus naik dan turun. Saat permintaan perangkat elektronik meningkat, produsen menambah kapasitas produksi. Karena pembangunan pabrik membutuhkan waktu lama, pasokan sering datang ketika permintaan mulai melambat, sehingga terjadi kelebihan pasokan dan harga chip turun. Siklus ini memengaruhi pendapatan dan margin perusahaan semikonduktor. Investor biasanya memantau tingkat persediaan, utilisasi pabrik, dan permintaan dari sektor pengguna seperti ponsel, pusat data, dan otomotif. Memahami siklus membantu menilai kinerja perusahaan secara lebih proporsional.',
     1, FALSE, (SELECT id_user FROM users WHERE email = 'nadia.redaksi@mail.com'), now() - interval '6 days', now() - interval '6 days');
