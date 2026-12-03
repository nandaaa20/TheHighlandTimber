# Rencana implementasi prototipe reservasi Highland

> Untuk pelaksana: gunakan superpowers:executing-plans untuk pengerjaan berurutan atau superpowers:subagent-driven-development jika pengguna memilih delegasi. Tanda centang diisi saat eksekusi.

**Tujuan.** Reviewer dapat mencari, memilih, memesan, dan menjadwal ulang satu kabin dalam simulasi frontend sekitar dua menit.

**Arsitektur.** Gunakan fungsi inventaris dan harga yang sama untuk sesi biasa dan demo. Pisahkan sumber data dan siklus penyimpanan kedua sesi. Pertahankan React, TypeScript, Vite, Vitest, dan React Testing Library yang sudah dipakai.

**Spesifikasi.** Keputusan pada chat perencanaan 3 Desember 2026 dirangkum di bawah. Target pengerjaan adalah salinan proyek di P.

## Batas produk dan fokus pemeriksaan

Satu reservasi memakai satu kabin. Inventaris contoh terdiri dari lima Cedar, empat Pine, dua Ridge, dan satu Summit. Sesi biasa baru dimulai kosong. Demo bersifat opsional, lokal, dan dapat diulang. Pertahankan identitas contoh serta teks Inggris dan Indonesia. Backend, pembayaran, dan inventaris lintas perangkat berada di luar lingkup.

Lima kasus yang harus dibuktikan ialah satu malam penuh di tengah rentang, konflik yang muncul sebelum klik konfirmasi, voucher lama tanpa rincian tarif, refresh saat demo aktif, dan penyimpanan browser gagal.

## 1. Inventaris per malam

Berkas utama: src/types/hotel.ts, src/data/rooms.ts, src/utils/booking.ts, src/__tests__/bookingUtils.test.ts.

- [ ] Jalankan npm.cmd run test:run dan npm.cmd run build di P untuk baseline baru. Baseline historis audit adalah 18 tes lulus.
- [ ] Tambah tes bahwa satu Ridge tersisa ketika satu unit terisi, dua Ridge membuat malam tersebut penuh, pembatalan membebaskan unit, dan check-out tidak mengurangi inventaris malam berikutnya. Jalankan tes dan amati kegagalan sebelum mengubah logika.
- [ ] Tambahkan jumlah unit pada data kamar. Hitung okupansi aktif per malam dalam interval check-in inklusif dan check-out eksklusif. Kembalikan sisa minimum dan tanggal penuh pertama. Saat reschedule kecualikan referensi reservasi yang diedit. Tolak tanggal tidak valid dan rentang kosong.
- [ ] Jalankan npm.cmd run test:run -- src/__tests__/bookingUtils.test.ts. Semua kasus harus lulus.

## 2. Harga, penyimpanan, dan reschedule

Berkas utama: src/utils/booking.ts, src/context/BookingContext.tsx, src/types/hotel.ts, src/components/booking/RescheduleModal.tsx, src/components/booking/BookingVoucherModal.tsx, src/pages/ReservationsPage.tsx. Tes di kedua berkas src/__tests__.

- [ ] Buat tes gagal untuk tarif katalog yang berubah setelah konfirmasi, reservasi lama tanpa rincian tarif, perubahan tanggal yang dibatalkan, serta dua kali klik simpan.
- [ ] Simpan tarif per malam, harga satuan tambahan dan basis tagihannya saat konfirmasi. Pakai satu perhitungan untuk pratinjau, penyimpanan, riwayat, dan voucher. Evaluasi ulang kelayakan promo dan diskon panjang menginap. Untuk data lama, tampilkan total historis apa adanya dan minta persetujuan atas kutipan harga baru sebelum menyimpan.
- [ ] Tampilkan total awal, total baru, selisih, dan penyebab perubahan. Cegah pencatatan ganda. Saat penyimpanan gagal, beri tahu bahwa reservasi hanya tersedia selama sesi itu.
- [ ] Verifikasi Ridge 4 orang tanpa tambahan atau promo: empat malam USD 3.560, tiga malam USD 2.967, hemat USD 593 setelah pajak dan layanan. Pastikan membatalkan pratinjau memulihkan total awal. Jalankan npm.cmd run test:run.

## 3. Pilihan kamar dan konfirmasi eksplisit

Berkas utama: src/context/BookingContext.tsx, src/pages/BookingPage.tsx, src/pages/HomePage.tsx, src/components/common/GuestPicker.tsx, src/components/common/DateRangePicker.tsx. Periksa juga jalur masuk dari RoomCard, RoomDetailPage, CompareDrawer dan pemulihan draft.

- [ ] Tambahkan tes integrasi gagal untuk perubahan jumlah tamu, pilihan penuh sebelum konfirmasi, dan semua tipe penuh.
- [ ] Pertahankan tanggal dan jumlah tamu. Tampilkan malam yang penuh serta alternatif yang muat dan tersedia sepanjang masa inap. Bandingkan total pada durasi, promo, dan tambahan yang sama. Pengguna memilih sendiri atau mengubah tanggal. Jelaskan batas enam tamu bila rombongan melebihi kapasitas terbesar.
- [ ] Cek inventaris dan kapasitas lagi pada klik terakhir. Pastikan ID kamar pada voucher identik dengan pilihan eksplisit terakhir. Arahkan fokus ke ringkasan sesudah pengguna memilih alternatif.
- [ ] Jalankan npm.cmd run test:run -- src/__tests__/BookingFlow.test.tsx. Perbarui ekspektasi lama tentang perpindahan kamar otomatis sesuai aturan baru.

## 4. Demo terisolasi dan bisa diulang

Berkas utama: src/context/BookingContext.tsx, src/pages/HomePage.tsx, src/components/layout/MainLayout.tsx, src/pages/BookingPage.tsx, src/pages/ReservationsPage.tsx, src/components/booking/BookingVoucherModal.tsx. Usulan berkas baru src/data/demoScenario.ts untuk menghasilkan contoh tanggal dan okupansi.

- [ ] Tulis tes gagal untuk masuk demo dari sesi biasa yang sudah berisi reservasi, refresh saat voucher terbuka, ulangi demo, dan keluar. Gunakan tanggal tetap dalam tes.
- [ ] Buat skenario empat tamu, empat malam di masa mendatang, Summit penuh satu malam, Ridge tersedia. Pisahkan okupansi contoh dari riwayat tamu. Sediakan tombol isi identitas contoh dan label simulasi sebelum pengisian serta pada voucher.
- [ ] Gunakan sessionStorage khusus tab untuk langkah demo, draft, reservasi demo, dan referensi voucher aktif. Simpan lokasi kembali beserta pencarian biasa saat masuk. Ulangi hanya mereset demo. Keluar mengembalikan lokasi, pencarian dan riwayat biasa. Saat penyimpanan ditolak, gunakan memori dan jelaskan batas refresh.
- [ ] Jalankan tes integrasi. Pastikan siklus demo berulang tidak menggandakan okupansi atau menulis ke riwayat biasa.

## 5. Kejelasan antarmuka dan bukti portofolio

Berkas utama: src/pages/ContactPage.tsx, src/components/common/MountainConditions.tsx, src/context/CurrencyContext.tsx, src/components/layout/Navbar.tsx, src/App.tsx, src/i18n/translations.ts, README.md.

- [ ] Ubah kontak menjadi informasi contoh, hilangkan klaim pesan diterima. Ganti klaim kondisi terkini dengan informasi statis yang jelas. Periksa label menu pembaca layar, status pemuatan rute, dan fokus pada dialog.
- [ ] Pisahkan preferensi bahasa dan mata uang, pertahankan pilihan lama ketika dibuka pertama kali. Uji bahasa Inggris dengan rupiah hingga voucher.
- [ ] Pastikan keempat kartu memperlihatkan kapasitas, tarif, dan pembeda utama. Evaluasi kegunaan perbandingan setelah kartu diperiksa di ponsel.
- [ ] Jalankan npm.cmd run test:run dan npm.cmd run build. Uji manual di viewport ponsel dan dengan keyboard dari sesi biasa berisi satu reservasi, melalui seluruh skenario hingga kembali. Catat hasil aktual, masalah, dan durasi. Build saja belum memverifikasi alur ini.
- [ ] Tambahkan petunjuk demo singkat dan studi kasus ke README dengan contoh USD 593 serta alasan memeriksa okupansi setiap malam. Nyatakan batas inventaris lokal. Tutup pekerjaan setelah hasil tes dan uji manual tercatat.

## Catatan eksekusi

- Inventaris, harga, pilihan eksplisit, sesi demo, dan kejelasan antarmuka diterapkan berurutan di salinan P. Salinan ini tidak memiliki metadata Git untuk worktree atau commit.
- Tes inventaris awal gagal karena satu pemesanan Ridge dianggap memenuhi satu tipe. Setelah perbaikan, tes mengonfirmasi sisa satu unit dan tanggal pertama yang penuh.
- Review akhir memicu pemulihan konfirmasi sebelum voucher dibuka, pembulatan rupiah ke satuan, sinkronisasi perubahan reservasi antartab, dan penghapusan janji respons pada kontak contoh. Penulisan serentak dari beberapa tab berada di luar jaminan prototipe.
- Build baseline lulus dan 18 tes baseline lulus. Build akhir lulus dan 24 tes akhir lulus. Edge headless pada viewport 390 × 844 lulus uji Tab, Enter, dan Escape untuk konflik Summit, alternatif Ridge, konfirmasi, refresh voucher, bahasa Inggris dengan rupiah, perubahan tiga malam, ulangi demo, dan pemulihan sesi biasa.
- Pengujian ponsel dilakukan lewat emulasi browser. Uji perangkat fisik dan pembaca layar masih terbuka.
