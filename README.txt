TOKOSURVEY v1.4 — EXCEL-FIRST ANDROID PWA
==========================================

PERUBAHAN UTAMA v1.1
- Hanya perlu upload Excel/CSV. Tidak perlu import KML/KMZ dari Google My Maps.
- Membaca format BLMCEK: KODE CUSTOMER, NAMA TOKO, DAFTAR ASAL, ALAMAT, KECAMATAN, KELURAHAN, GPS.
- Kolom GPS berisi "latitude,longitude" (contoh -7.85812,112.50794) otomatis diparsing.
- Pin peta langsung dibuat dari koordinat Excel.
- KML dan KMZ dapat diunduh dari data yang sama.
- Peta interaktif dengan pengelompokan pin.
- Data toko dipertahankan setelah browser ditutup; foto disimpan di IndexedDB.
- GPS: jarak dari pin maksimal 50 m dan akurasi GPS perangkat maksimal 50 m.
- Ambil banyak foto per toko, nama otomatis KODE_01.jpg, KODE_02.jpg, dst.
- Ekspor ZIP foto dan CSV rekap.
- Cadangan lengkap ZIP berisi daftar toko, foto, dan metadata GPS; pemulihan menggabungkan data tanpa menggandakan foto yang sama.
- Cari toko berdasarkan posisi GPS perangkat, pilih radius 5–100 km, dan urutkan toko dari yang paling dekat.

CARA PAKAI
1. Unggah folder ini ke hosting statis HTTPS. Hosting gratis seperti GitHub Pages atau Netlify cukup; aplikasi tidak memerlukan server berbayar.
2. Buka URL HTTPS dari Chrome Android.
3. Beri izin lokasi dan kamera/foto.
4. Upload BLMCEK.xlsx.
5. Peta dan daftar toko terisi otomatis. Unduh KML/KMZ bila diperlukan.
6. Setelah Excel dimuat, izinkan akses lokasi. Aplikasi langsung mengurutkan toko dalam radius pencarian dari jarak terdekat; ubah radius bila perlu.
7. Pilih toko dari daftar → Cek GPS → jika valid, Ambil Foto.
8. Ekspor ZIP/CSV setelah survei. Gunakan “Simpan cadangan lengkap” untuk mengamankan data browser dan “Pulihkan / gabungkan cadangan” untuk memulihkan atau memindahkannya.

PENTING
- Kamera dan GPS browser membutuhkan HTTPS atau localhost.
- Peta dasar menggunakan OpenStreetMap dan perlu internet.
- Library XLSX, JSZip, Leaflet, dan marker cluster dimuat dari CDN; perlu internet saat fitur terkait pertama kali digunakan.
- Foto disimpan di browser perangkat ini. Ekspor ZIP secara berkala; menghapus data situs/browser dapat menghapus foto lokal.
- Posisi GPS hanya digunakan di perangkat untuk menghitung jarak toko dan tidak disimpan pada server aplikasi.
- Tidak ada sinkronisasi cloud/multi-perangkat pada versi ini. Hosting berbayar hanya diperlukan jika memilih paket berbayar sendiri atau menambah backend sinkronisasi; fitur inti dapat dipakai dari hosting statis gratis.
- KML/KMZ berisi seluruh pin yang koordinatnya valid. Aplikasi tidak melakukan geocoding nama/alamat karena workbook BLMCEK sudah memiliki GPS.
- Validasi GPS browser bergantung pada sensor dan izin perangkat. Jika akurasi lebih buruk dari 50 m, aplikasi meminta pengguna mencoba lagi.
- Versi ini adalah MVP untuk uji lapangan; uji dahulu di beberapa toko sebelum dipakai untuk seluruh batch.
