# SIM-RM Web — Sistem Informasi Peminjaman dan Pengembalian Berkas Rekam Medis

Versi **website modern** dari proyek UAS **SIM-RM** (sebelumnya berbasis *Visual Basic .NET / Visual Studio 2022 + MySQL*) untuk **Rumah Sakit STIKES Hang Tuah Surabaya — D4 Manajemen Informasi Kesehatan**.

- **Disusun oleh:** Nauval Achmad Dimas Suyanto (`2450015`)
- **Mata Kuliah:** Pemrograman Visual
- **Dosen Pengampu:** Agustinus Setiono, S.Kom., M.M.
- **Database referensi:** `simrm` (skema MySQL tersedia di [`database/simrm.sql`](./database/simrm.sql))

## Akun Login
- **Username:** `admin`
- **Password:** `admin123`

## Fitur Lengkap
1. **Login** — Split card bertema Rumah Sakit STIKES Hang Tuah Surabaya dengan validasi akun dan tombol isi cepat akun demo.
2. **Dashboard** — Sapaan petugas, 4 kartu statistik (Total Berkas, Tersedia, Dipinjam, Terlambat >3 hari), aksi cepat, tabel *Peminjaman terbaru*, grafik distribusi per unit, dan grafik komposisi status berkas.
3. **Data Berkas** — CRUD lengkap (`Simpan`, `Edit`, `Hapus`, `Reset`), saran **No. RM Otomatis**, pencarian cepat, dan filter status.
4. **Data Unit** — CRUD unit peminjam (`SARAF001`–`RJ001`) yang terhubung langsung ke dropdown Peminjaman dan Laporan.
5. **Peminjaman** — Pencarian No. RM dengan autocomplete, pratinjau identitas & lokasi rak, status otomatis menjadi `Dipinjam`, serta panel *Peminjaman Aktif* dengan peringatan merah untuk berkas >3 hari.
6. **Pengembalian** — Pilih dari daftar aktif atau cari No. RM, tentukan tanggal kembali & kondisi (`Baik`, `Rusak`, `Kurang Lengkap`, `Hilang`), status berkas otomatis kembali `Tersedia`.
7. **Riwayat** — Pencarian kata kunci, filter status (`Dipinjam`, `Terlambat`, `Dikembalikan`), modal detail transaksi, dan ekspor PDF riwayat.
8. **Laporan** — Filter rentang tanggal, unit, dan status; ringkasan otomatis di atas tabel; **Cetak** dengan kop surat resmi Rumah Sakit STIKES Hang Tuah Surabaya; **Export PDF** (`jsPDF` + `autoTable`) dan **Export CSV**.
9. **Panduan & Info** — Referensi Status Berkas & Peringatan, Tips & Solusi Kendala, informasi proyek & database `simrm`, serta fitur **Backup JSON**, **Restore JSON**, dan **Reset Data Demo**.

## Menjalankan Secara Lokal

> **Catatan Windows PowerShell:** Jika `npm` terblokir ExecutionPolicy, gunakan `npm.cmd`.

```powershell
cd "C:\Users\No Name\.gemini\antigravity\scratch\sim-rm-web"
npm.cmd install
npm.cmd run dev
```

Untuk build produksi:

```powershell
npm.cmd run build
npm.cmd run preview
```

## Penyimpanan Data
Saat ini data tersimpan otomatis di `localStorage` browser (`simrm_database_v1`) dengan data awal sesuai panduan PDF (7 berkas, 11 unit, dan 5 transaksi). Skema SQL untuk integrasi backend MySQL (`XAMPP` / `MariaDB`) tersedia lengkap di `database/simrm.sql`.
