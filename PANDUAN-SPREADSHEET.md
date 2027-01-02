# Panduan: data portofolio dari Google Sheets

Semua isi website (nama, kontak, skill, riwayat, project, sertifikat, dll.) sekarang
dibaca dari spreadsheet, bukan lagi ditulis langsung di `index.html`.

## Isi paket

| File | Fungsi |
|---|---|
| `portfolio-data.xlsx` | Spreadsheet berisi data kamu saat ini (10 tab + tab PETUNJUK). Upload ke Google Drive. |
| `index.html` | Kerangka halaman (tanpa data). |
| `assets/js/config.js` | **Satu-satunya file yang kamu ubah**: tempat menempel ID spreadsheet. |
| `assets/js/data-loader.js` | Mengambil data dan menyusun halaman. |
| `assets/js/script.js`, `assets/css/style.css` | Animasi, filter, popup, tampilan (sudah disesuaikan). |
| `assets/data/*.csv` | Data cadangan. Website tetap tampil walau Google Sheets gagal dimuat. |

## Langkah menyambungkan (sekitar 5 menit)

1. **Upload** `portfolio-data.xlsx` ke Google Drive, klik dua kali, lalu **File > Save as Google Sheets**.
2. Klik **Share / Bagikan** > *General access* > **Anyone with the link** > peran **Viewer**.
3. **Salin ID** dari alamat spreadsheet:
   `https://docs.google.com/spreadsheets/d/` **`ID_ADA_DI_SINI`** `/edit`
4. Buka `assets/js/config.js`, tempel ke `sheetId: 'ID_ADA_DI_SINI'`.
5. Timpa semua file paket ini ke project, push ke GitHub (Vercel otomatis deploy).

Selesai. Mulai sekarang cukup edit spreadsheet, lalu muat ulang website
(Google kadang butuh 1 sampai 5 menit untuk memperbarui).

> Sebelum `sheetId` diisi, website memakai file di `assets/data/` (isinya sama dengan data awal),
> jadi paket ini bisa langsung dipakai dan diuji dulu.

## Cara mengubah isi

| Mau mengubah | Tab | Catatan |
|---|---|---|
| Nama, foto, judul yang diketik, deskripsi About, badge Open to work | `settings` | `titles` dipisah tanda `\|`. `open_to_work`: yes / no |
| Email, telepon, tanggal lahir, lokasi | `contacts` | Tambah baris untuk kontak baru |
| LinkedIn, GitHub, dll. | `social` | `icon` = nama ikon dari ionic.io/ionicons |
| Pilihan file Download CV | `cv_files` | Satu baris per bahasa |
| What I'm doing | `services` | |
| Logo teknologi yang berjalan | `tools` | `style`: dark / mid untuk logo yang terlalu gelap |
| Pendidikan, pengalaman kerja, organisasi | `resume` | Baris dengan `section` sama dikelompokkan otomatis |
| Language dan My skills | `skills` | `tags` dipisah `\|`; `level` 0 sampai 100 |
| Project | `projects` | `category` otomatis jadi tombol filter; `images` dipisah `\|` |
| Sertifikat | `certificates` | `description` kosong = dibuat otomatis |

Aturan umum:
- **Jangan ubah nama tab dan nama kolom** (baris pertama).
- **Urutan baris = urutan tampil.** Tambah baris baru di bawah kapan saja.
- Kolom **`visible`**: isi `no` untuk menyembunyikan baris tanpa menghapusnya.
- Foto/gambar: tulis path file di project (`./assets/images/foto.webp`) atau link `https://...`.
  Gambar tetap harus ada di folder `assets/images/` (spreadsheet hanya menyimpan namanya).

## Mengecek apakah berhasil

Buka alamat ini di browser (ganti `ID` dengan ID spreadsheet kamu):

```
https://docs.google.com/spreadsheets/d/ID/gviz/tq?tqx=out:csv&sheet=settings
```

- Muncul teks CSV berisi `key,value,...` : spreadsheet sudah benar.
- Diminta login / muncul halaman Google : bagian Share belum "Anyone with the link".

Di website, buka DevTools (F12) > Console. Baris `[Portfolio] Sumber data per tab`
menunjukkan sumber tiap tab: `google` (dari spreadsheet), `cache` (salinan terakhir),
atau `local` (file cadangan).

## Kalau ada masalah

| Gejala | Penyebab / solusi |
|---|---|
| Data tidak berubah setelah edit spreadsheet | `sheetId` di `config.js` masih kosong, atau Google belum memperbarui (tunggu beberapa menit, muat ulang dengan Ctrl+F5). |
| Satu bagian tampil data lama | Nama tab / kolom diubah. Lihat peringatan kuning di Console, di situ tertulis kolom mana yang hilang. Bagian itu otomatis memakai data cadangan. |
| Layar loading menampilkan "Data portofolio gagal dimuat" | Buka lewat Live Server atau hosting, **bukan** klik dua kali `index.html` (browser memblokir pembacaan file dari file://). Pastikan folder `assets/data/` ada. |
| Angka/tahun hilang | Pastikan sel berformat **Plain text** (Format > Number > Plain text). |
| Tombol filter kategori tidak muncul | Hanya ada satu kategori di tab `projects` (memang disembunyikan). |

## Hal yang perlu diketahui

- **Spreadsheet bersifat publik** bagi siapa pun yang punya link. Jangan simpan data rahasia.
  Tanggal lahir dan nomor telepon yang kamu isi di tab `contacts` bisa dibaca dari spreadsheet itu.
  Efek blur di website hanya tampilan, bukan penyamaran data.
- **Mesin pencari:** isi halaman kini disusun oleh JavaScript. Google umumnya bisa membacanya,
  tapi tidak secepat HTML biasa. Judul dan deskripsi halaman (untuk hasil pencarian dan preview link)
  tetap ditulis langsung di `index.html`, silakan ubah di sana bila perlu.
- Halaman "Location" (peta) di `index.html` tidak ikut spreadsheet dan belum ada link menunya.
- **Memperbarui file cadangan** (opsional): di Google Sheets pilih tiap tab, lalu
  *File > Download > Comma-separated values (.csv)*, ganti nama file menjadi nama tab
  (mis. `projects.csv`) dan taruh di `assets/data/`.
