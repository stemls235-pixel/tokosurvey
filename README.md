# TokoSurvey v1.23

Aplikasi survei toko berbasis web untuk Android. Impor Excel/CSV BLMCEK, lihat lokasi toko pada peta, verifikasi GPS, ambil foto, lalu ekspor rekap dan cadangan.

## Fitur

- Impor data toko dari Excel atau CSV.
- Pin peta serta ekspor KML/KMZ.
- Kamera dan galeri dapat digunakan setelah toko dipilih; GPS opsional dan tidak ada batas jarak.
- Saat ekspor ZIP, pilih ukuran asli, kompres kecil (maks. 1.600 piksel, kualitas 76%), atau sedang (maks. 2.000 piksel, kualitas 88%).
- Foto baru disimpan di browser sebagai file asli agar opsi ukuran asli tersedia; foto yang sudah tersimpan dari versi sebelumnya tetap memakai versi yang sudah ada.
- Tombol kamera tersedia untuk KD CUST saja atau KD CUST + X, C, F, maupun FF; kamera dibuka dalam pratinjau langsung dengan pilihan lensa 1×/0,6× sebelum tombol rana. Pilihan 0,6× mencoba kamera ultrawide, kamera belakang alternatif, lalu zoom kamera jika tersedia. Jika perangkat/browser hanya mengekspos lensa 1×, aplikasi memberi tahu bahwa 0,6× tidak aktif.
- ZIP dapat dipilih menurut tanggal survei, menampilkan jumlah foto per tanggal, dan menaruh foto rata dalam satu folder SURVEY_tanggal.
- Nama file memakai kode customer saja atau langsung ditambah X, C, F, maupun FF; nomor tanpa pemisah ditambahkan bila nama akan bentrok.
- Setelah Excel dimuat, aplikasi meminta GPS dan langsung mengurutkan toko dalam radius 5–100 km dari yang paling dekat.
- Foto banyak untuk setiap toko, disimpan lokal pada browser.
- Ekspor ZIP foto, CSV rekap, dan cadangan lengkap.
- Hapus semua foto tersimpan dengan PIN 000 dan konfirmasi tambahan; data toko tetap tersimpan.
- Langkah review per customer menampilkan foto, menyediakan kategori jenis toko, dan menyimpan pilihan serta jumlah freezer, perangkat es krim, dan chiller pribadi maupun brand.
- Review menampilkan customer yang difoto pada hari ini, menyediakan pilihan tanggal survei, pencarian kategori, tombol tambah/kurang perangkat, serta pratinjau foto yang menyesuaikan layar.
- Kartu customer berwarna merah jika Jenis toko dan Toko Bermasalah belum diisi; kartu berubah hijau jika salah satunya sudah diisi. Aset pribadi memakai abu-abu gelap dan aset brand oranye. Ekspor Excel mengelompokkan enam kolom aset menurut PRIBADI lalu BRAND, masing-masing berurutan Freezer, Es Krim, Chiller; kode customer ditulis delapan digit.
- Review memiliki status Toko Bermasalah (Tutup Permanen, Tidak Potensi, Alih Usaha, Double Customer) dan kolom catatan Pembenahan GPS; keduanya ikut tersimpan dan masuk ke workbook ZIP.
- Kategori yang terakhir dipilih muncul di urutan pertama; kategori yang paling sering dipakai naik ke bagian atas. Review tersimpan otomatis di perangkat dan ikut dalam cadangan lengkap.
- ZIP menyertakan `REVIEW_SURVEI.xlsx` dengan lembar Review Customer dan Foto Survei, termasuk klasifikasi, jumlah perangkat, dan foto sesuai tanggal ekspor.
- Pulihkan cadangan dengan menggabungkan data tanpa menggandakan foto yang sama.
- Bisa dipasang sebagai PWA di Chrome Android.

## Menjalankan melalui GitHub Pages

1. Buat repositori publik dengan nama `tokosurvey` pada akun GitHub.
2. Unggah seluruh isi folder ini ke branch `main`.
3. Buka **Settings → Pages** lalu pilih **GitHub Actions** sebagai sumber deploy.
4. Setelah workflow **Deploy TokoSurvey** selesai, buka URL Pages yang muncul di pengaturan repositori.
5. Unggah Excel dan izinkan GPS untuk daftar toko terdekat. Foto dapat diambil atau dipilih setelah toko dipilih tanpa batas jarak 50 m.
6. Buka dari Chrome Android dan pilih **Pasang aplikasi** jika tombolnya tersedia.

Situs memerlukan HTTPS untuk kamera dan GPS. Peta dan pustaka Excel/ZIP dimuat dari internet. Data toko dan foto tersimpan di browser perangkat, bukan di server. Ekspor cadangan sebelum menghapus data browser atau berpindah perangkat.

## Privasi dan batasan

Tidak ada backend, login, atau sinkronisasi cloud. Foto dan data survei tidak dikirim ke repositori GitHub oleh aplikasi. Repositori hanya menyimpan berkas sumber aplikasi. Kode sumber di repositori publik dapat dilihat siapa saja.
