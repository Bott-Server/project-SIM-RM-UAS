export type PageId =
  | 'dashboard'
  | 'berkas'
  | 'unit'
  | 'peminjaman'
  | 'pengembalian'
  | 'riwayat'
  | 'laporan'
  | 'panduan';

export type JenisKelamin = 'L' | 'P';

export type StatusBerkas = 'Tersedia' | 'Dipinjam';

export type KondisiBerkas = 'Baik' | 'Rusak' | 'Kurang Lengkap' | 'Hilang';

export type StatusTransaksi = 'Dipinjam' | 'Dikembalikan';

export interface UserAccount {
  id: string;
  username: string;
  password: string; // Local demo only (simulating MySQL simrm users table)
  displayName: string; // Short name shown in "Petugas: Nauval" / "Selamat datang, Nauval!"
  fullName: string;
  role: string;
}

export interface BerkasRecord {
  noRm: string;
  namaPasien: string;
  jenisKelamin: JenisKelamin;
  tglLahir: string; // YYYY-MM-DD
  lokasiRak: string;
  status: StatusBerkas;
  createdAt: string;
}

export interface UnitRecord {
  kodeUnit: string;
  namaUnit: string;
  createdAt: string;
}

export interface PeminjamanRecord {
  id: string;
  noRm: string;
  kodeUnit: string;
  tglPinjam: string; // YYYY-MM-DD
  tglKembali: string | null; // YYYY-MM-DD or null
  kondisiKembali: KondisiBerkas | null;
  petugas: string;
  status: StatusTransaksi;
  catatan?: string;
  createdAt: string;
}

export interface EnrichedPeminjaman extends PeminjamanRecord {
  namaPasien: string;
  lokasiRak: string;
  namaUnit: string;
  lamaPinjamHari: number;
  isTerlambat: boolean;
  statusTampil: 'Tersedia' | 'Dipinjam' | 'Terlambat' | 'Dikembalikan';
}

export interface SimRmDatabase {
  users: UserAccount[];
  berkas: BerkasRecord[];
  unit: UnitRecord[];
  peminjaman: PeminjamanRecord[];
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  description?: string;
}
