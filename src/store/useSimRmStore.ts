import { useCallback, useEffect, useMemo, useState } from 'react';
import type {
  BerkasRecord,
  EnrichedPeminjaman,
  KondisiBerkas,
  SimRmDatabase,
  UnitRecord,
  UserAccount,
} from '../types';
import { createSeedDatabase } from '../data/seedData';
import { diffDays, formatNoRm, isOverdue } from '../utils/dateUtils';

const STORAGE_KEY = 'simrm_database_v1';
const SESSION_KEY = 'simrm_session_v1';

export interface ActionResult {
  ok: boolean;
  message: string;
}

function loadDatabase(): SimRmDatabase {
  const defaultUsers = createSeedDatabase().users;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = createSeedDatabase();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw) as SimRmDatabase;
    if (
      Array.isArray(parsed.berkas) &&
      Array.isArray(parsed.unit) &&
      Array.isArray(parsed.peminjaman)
    ) {
      // Pastikan akun login selalu tersinkron ke kredensial terbaru (admin / admin123)
      const migrated: SimRmDatabase = { ...parsed, users: defaultUsers };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
      return migrated;
    }
  } catch {
    // Fallback to seed if corrupted
  }
  const seed = createSeedDatabase();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
  return seed;
}

function loadSessionUser(db: SimRmDatabase): UserAccount | null {
  try {
    const id = localStorage.getItem(SESSION_KEY);
    if (!id) return null;
    return db.users.find((u) => u.id === id) ?? null;
  } catch {
    return null;
  }
}

export function useSimRmStore() {
  const [db, setDb] = useState<SimRmDatabase>(() => loadDatabase());
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() => loadSessionUser(loadDatabase()));

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch {
      // Ignore quota errors gracefully
    }
  }, [db]);

  const login = useCallback(
    (username: string, password: string): ActionResult => {
      const u = username.trim().toLowerCase();
      const found = db.users.find(
        (acc) => acc.username.toLowerCase() === u && acc.password === password
      );
      if (!found) {
        return {
          ok: false,
          message: 'Username atau password salah. Periksa kembali data yang dimasukkan.',
        };
      }
      setCurrentUser(found);
      try {
        localStorage.setItem(SESSION_KEY, found.id);
      } catch {
        // ignore
      }
      return { ok: true, message: `Selamat datang, ${found.displayName}!` };
    },
    [db.users]
  );

  const logout = useCallback(() => {
    setCurrentUser(null);
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch {
      // ignore
    }
  }, []);

  // Derived enriched transactions
  const enrichedTransactions: EnrichedPeminjaman[] = useMemo(() => {
    const berkasMap = new Map(db.berkas.map((b) => [b.noRm, b]));
    const unitMap = new Map(db.unit.map((u) => [u.kodeUnit, u]));
    return [...db.peminjaman]
      .sort((a, b) => {
        // Prioritaskan aktif terbaru, lalu berdasarkan tglPinjam & createdAt descending
        if (a.status !== b.status) return a.status === 'Dipinjam' ? -1 : 1;
        if (a.tglPinjam !== b.tglPinjam) return a.tglPinjam < b.tglPinjam ? 1 : -1;
        return a.createdAt < b.createdAt ? 1 : -1;
      })
      .map((trx) => {
        const berkas = berkasMap.get(trx.noRm);
        const unit = unitMap.get(trx.kodeUnit);
        const terlambat = isOverdue(trx.tglPinjam, trx.status, trx.tglKembali);
        const lamaPinjamHari = diffDays(trx.tglPinjam, trx.tglKembali);
        return {
          ...trx,
          namaPasien: berkas?.namaPasien ?? '(Berkas Dihapus)',
          lokasiRak: berkas?.lokasiRak ?? '-',
          namaUnit: unit?.namaUnit ?? trx.kodeUnit,
          lamaPinjamHari,
          isTerlambat: terlambat,
          statusTampil:
            trx.status === 'Dikembalikan'
              ? 'Dikembalikan'
              : terlambat
                ? 'Terlambat'
                : 'Dipinjam',
        };
      });
  }, [db.berkas, db.peminjaman, db.unit]);

  const activeLoans = useMemo(
    () => enrichedTransactions.filter((t) => t.status === 'Dipinjam'),
    [enrichedTransactions]
  );

  const overdueLoans = useMemo(
    () => activeLoans.filter((t) => t.isTerlambat),
    [activeLoans]
  );

  const stats = useMemo(() => {
    const totalBerkas = db.berkas.length;
    const berkasDipinjam = db.berkas.filter((b) => b.status === 'Dipinjam').length;
    const berkasTersedia = totalBerkas - berkasDipinjam;
    const totalTerlambat = overdueLoans.length;
    return {
      totalBerkas,
      berkasTersedia,
      berkasDipinjam,
      totalTerlambat,
      totalUnit: db.unit.length,
      totalTransaksi: db.peminjaman.length,
    };
  }, [db.berkas, db.peminjaman.length, db.unit.length, overdueLoans.length]);

  const getNextNoRm = useCallback((): string => {
    const nums = db.berkas
      .map((b) => Number(b.noRm))
      .filter((n) => !Number.isNaN(n) && Number.isFinite(n));
    const max = nums.length > 0 ? Math.max(...nums) : 0;
    return String(max + 1).padStart(6, '0');
  }, [db.berkas]);

  // --- CRUD Data Berkas ---
  const addBerkas = useCallback(
    (payload: Omit<BerkasRecord, 'createdAt'>): ActionResult => {
      const noRm = formatNoRm(payload.noRm);
      if (!noRm) return { ok: false, message: 'No. Rekam Medis wajib diisi.' };
      if (!payload.namaPasien.trim()) return { ok: false, message: 'Nama Pasien wajib diisi.' };
      if (!payload.tglLahir) return { ok: false, message: 'Tanggal Lahir wajib diisi.' };
      if (!payload.lokasiRak.trim()) return { ok: false, message: 'Lokasi Rak wajib diisi.' };

      const exists = db.berkas.some((b) => b.noRm.toUpperCase() === noRm.toUpperCase());
      if (exists) {
        return { ok: false, message: `No. Rekam Medis "${noRm}" sudah terdaftar.` };
      }

      const record: BerkasRecord = {
        ...payload,
        noRm,
        namaPasien: payload.namaPasien.trim(),
        lokasiRak: payload.lokasiRak.trim().toUpperCase(),
        createdAt: new Date().toISOString(),
      };

      setDb((prev) => ({
        ...prev,
        berkas: [record, ...prev.berkas],
      }));
      return { ok: true, message: `Berkas ${record.noRm} (${record.namaPasien}) berhasil disimpan.` };
    },
    [db.berkas]
  );

  const updateBerkas = useCallback(
    (originalNoRm: string, payload: Omit<BerkasRecord, 'createdAt'>): ActionResult => {
      const target = db.berkas.find((b) => b.noRm === originalNoRm);
      if (!target) return { ok: false, message: 'Pilih berkas terlebih dahulu dari tabel.' };

      const nextNoRm = formatNoRm(payload.noRm);
      if (!nextNoRm) return { ok: false, message: 'No. Rekam Medis wajib diisi.' };
      if (!payload.namaPasien.trim()) return { ok: false, message: 'Nama Pasien wajib diisi.' };
      if (!payload.lokasiRak.trim()) return { ok: false, message: 'Lokasi Rak wajib diisi.' };

      if (
        nextNoRm !== originalNoRm &&
        db.berkas.some((b) => b.noRm.toUpperCase() === nextNoRm.toUpperCase())
      ) {
        return { ok: false, message: `No. Rekam Medis "${nextNoRm}" sudah dipakai berkas lain.` };
      }

      // Jaga konsistensi jika sedang dipinjam
      const hasActiveLoan = db.peminjaman.some(
        (p) => p.noRm === originalNoRm && p.status === 'Dipinjam'
      );
      if (hasActiveLoan && payload.status === 'Tersedia') {
        return {
          ok: false,
          message:
            'Berkas sedang dalam peminjaman aktif. Gunakan menu Pengembalian untuk mengembalikan berkas.',
        };
      }

      setDb((prev) => ({
        ...prev,
        berkas: prev.berkas.map((b) =>
          b.noRm === originalNoRm
            ? {
                ...b,
                noRm: nextNoRm,
                namaPasien: payload.namaPasien.trim(),
                jenisKelamin: payload.jenisKelamin,
                tglLahir: payload.tglLahir,
                lokasiRak: payload.lokasiRak.trim().toUpperCase(),
                status: payload.status,
              }
            : b
        ),
        peminjaman:
          nextNoRm !== originalNoRm
            ? prev.peminjaman.map((p) => (p.noRm === originalNoRm ? { ...p, noRm: nextNoRm } : p))
            : prev.peminjaman,
      }));
      return { ok: true, message: `Data berkas ${nextNoRm} berhasil diperbarui.` };
    },
    [db.berkas, db.peminjaman]
  );

  const deleteBerkas = useCallback(
    (noRm: string): ActionResult => {
      const target = db.berkas.find((b) => b.noRm === noRm);
      if (!target) return { ok: false, message: 'Berkas tidak ditemukan.' };
      const activeLoan = db.peminjaman.some((p) => p.noRm === noRm && p.status === 'Dipinjam');
      if (activeLoan || target.status === 'Dipinjam') {
        return {
          ok: false,
          message: `Berkas ${noRm} sedang dipinjam. Selesaikan pengembalian terlebih dahulu.`,
        };
      }

      setDb((prev) => ({
        ...prev,
        berkas: prev.berkas.filter((b) => b.noRm !== noRm),
      }));
      return { ok: true, message: `Berkas ${noRm} (${target.namaPasien}) berhasil dihapus.` };
    },
    [db.berkas, db.peminjaman]
  );

  // --- CRUD Data Unit ---
  const addUnit = useCallback(
    (payload: { kodeUnit: string; namaUnit: string }): ActionResult => {
      const kodeUnit = payload.kodeUnit.trim().toUpperCase();
      const namaUnit = payload.namaUnit.trim();
      if (!kodeUnit) return { ok: false, message: 'Kode Unit wajib diisi.' };
      if (!namaUnit) return { ok: false, message: 'Nama Unit wajib diisi.' };
      if (db.unit.some((u) => u.kodeUnit.toUpperCase() === kodeUnit)) {
        return { ok: false, message: `Kode Unit "${kodeUnit}" sudah terdaftar.` };
      }

      const record: UnitRecord = {
        kodeUnit,
        namaUnit,
        createdAt: new Date().toISOString(),
      };
      setDb((prev) => ({
        ...prev,
        unit: [record, ...prev.unit],
      }));
      return { ok: true, message: `Unit "${namaUnit}" (${kodeUnit}) berhasil ditambahkan.` };
    },
    [db.unit]
  );

  const updateUnit = useCallback(
    (originalKode: string, payload: { kodeUnit: string; namaUnit: string }): ActionResult => {
      const kodeUnit = payload.kodeUnit.trim().toUpperCase();
      const namaUnit = payload.namaUnit.trim();
      if (!kodeUnit || !namaUnit) {
        return { ok: false, message: 'Kode Unit dan Nama Unit wajib diisi.' };
      }
      if (
        kodeUnit !== originalKode &&
        db.unit.some((u) => u.kodeUnit.toUpperCase() === kodeUnit)
      ) {
        return { ok: false, message: `Kode Unit "${kodeUnit}" sudah dipakai unit lain.` };
      }

      setDb((prev) => ({
        ...prev,
        unit: prev.unit.map((u) =>
          u.kodeUnit === originalKode ? { ...u, kodeUnit, namaUnit } : u
        ),
        peminjaman:
          kodeUnit !== originalKode
            ? prev.peminjaman.map((p) =>
                p.kodeUnit === originalKode ? { ...p, kodeUnit } : p
              )
            : prev.peminjaman,
      }));
      return { ok: true, message: `Unit ${kodeUnit} berhasil diperbarui.` };
    },
    [db.unit]
  );

  const deleteUnit = useCallback(
    (kodeUnit: string): ActionResult => {
      const hasActive = db.peminjaman.some(
        (p) => p.kodeUnit === kodeUnit && p.status === 'Dipinjam'
      );
      if (hasActive) {
        return {
          ok: false,
          message: `Unit ${kodeUnit} masih memiliki peminjaman aktif dan tidak dapat dihapus.`,
        };
      }
      const target = db.unit.find((u) => u.kodeUnit === kodeUnit);
      setDb((prev) => ({
        ...prev,
        unit: prev.unit.filter((u) => u.kodeUnit !== kodeUnit),
      }));
      return {
        ok: true,
        message: `Unit ${target ? target.namaUnit : kodeUnit} berhasil dihapus.`,
      };
    },
    [db.peminjaman, db.unit]
  );

  // --- Transaksi Peminjaman ---
  const createPeminjaman = useCallback(
    (payload: {
      noRm: string;
      kodeUnit: string;
      tglPinjam: string;
      petugas: string;
      catatan?: string;
    }): ActionResult => {
      const noRm = formatNoRm(payload.noRm);
      const berkas = db.berkas.find((b) => b.noRm.toUpperCase() === noRm.toUpperCase());
      if (!berkas) {
        return { ok: false, message: `Berkas dengan No. RM "${noRm}" tidak ditemukan.` };
      }
      if (berkas.status === 'Dipinjam') {
        return {
          ok: false,
          message: `Berkas ${berkas.noRm} (${berkas.namaPasien}) sedang berstatus Dipinjam.`,
        };
      }
      const unit = db.unit.find((u) => u.kodeUnit === payload.kodeUnit);
      if (!unit) {
        return { ok: false, message: 'Pilih Unit tujuan yang valid.' };
      }
      if (!payload.tglPinjam) {
        return { ok: false, message: 'Tanggal pinjam wajib diisi.' };
      }

      const newId = `TRX-${payload.tglPinjam.replace(/-/g, '')}-${String(
        Math.floor(Math.random() * 900) + 100
      )}`;

      setDb((prev) => ({
        ...prev,
        berkas: prev.berkas.map((b) =>
          b.noRm === berkas.noRm ? { ...b, status: 'Dipinjam' } : b
        ),
        peminjaman: [
          {
            id: newId,
            noRm: berkas.noRm,
            kodeUnit: unit.kodeUnit,
            tglPinjam: payload.tglPinjam,
            tglKembali: null,
            kondisiKembali: null,
            petugas: payload.petugas || 'Nauval',
            status: 'Dipinjam',
            catatan: payload.catatan?.trim() || '',
            createdAt: new Date().toISOString(),
          },
          ...prev.peminjaman,
        ],
      }));

      return {
        ok: true,
        message: `Peminjaman berkas ${berkas.noRm} (${berkas.namaPasien}) ke ${unit.namaUnit} berhasil dicatat.`,
      };
    },
    [db.berkas, db.unit]
  );

  // --- Transaksi Pengembalian ---
  const processPengembalian = useCallback(
    (payload: {
      transactionId: string;
      tglKembali: string;
      kondisiKembali: KondisiBerkas;
      catatan?: string;
    }): ActionResult => {
      const trx = db.peminjaman.find(
        (p) => p.id === payload.transactionId && p.status === 'Dipinjam'
      );
      if (!trx) {
        return { ok: false, message: 'Transaksi peminjaman aktif tidak ditemukan.' };
      }
      if (!payload.tglKembali) {
        return { ok: false, message: 'Tanggal kembali wajib diisi.' };
      }
      if (payload.tglKembali < trx.tglPinjam) {
        return {
          ok: false,
          message: 'Tanggal kembali tidak boleh lebih awal dari tanggal pinjam.',
        };
      }

      const berkas = db.berkas.find((b) => b.noRm === trx.noRm);

      setDb((prev) => ({
        ...prev,
        berkas: prev.berkas.map((b) =>
          b.noRm === trx.noRm ? { ...b, status: 'Tersedia' } : b
        ),
        peminjaman: prev.peminjaman.map((p) =>
          p.id === trx.id
            ? {
                ...p,
                tglKembali: payload.tglKembali,
                kondisiKembali: payload.kondisiKembali,
                status: 'Dikembalikan',
                catatan: payload.catatan?.trim()
                  ? payload.catatan.trim()
                  : p.catatan,
              }
            : p
        ),
      }));

      return {
        ok: true,
        message: `Berkas ${trx.noRm}${berkas ? ` (${berkas.namaPasien})` : ''} berhasil dikembalikan dengan kondisi ${payload.kondisiKembali}.`,
      };
    },
    [db.berkas, db.peminjaman]
  );

  // --- Reset / Backup / Restore ---
  const resetDemoData = useCallback(() => {
    const seed = createSeedDatabase();
    setDb(seed);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
  }, []);

  const exportDatabaseJson = useCallback(() => {
    const blob = new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `backup-simrm-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [db]);

  const importDatabaseJson = useCallback((jsonText: string): ActionResult => {
    try {
      const parsed = JSON.parse(jsonText) as SimRmDatabase;
      if (
        !Array.isArray(parsed.users) ||
        !Array.isArray(parsed.berkas) ||
        !Array.isArray(parsed.unit) ||
        !Array.isArray(parsed.peminjaman)
      ) {
        return { ok: false, message: 'Format file backup JSON tidak valid.' };
      }
      setDb(parsed);
      return {
        ok: true,
        message: `Berhasil memulihkan ${parsed.berkas.length} berkas, ${parsed.unit.length} unit, dan ${parsed.peminjaman.length} transaksi.`,
      };
    } catch {
      return { ok: false, message: 'File tidak dapat dibaca sebagai JSON yang valid.' };
    }
  }, []);

  return {
    db,
    currentUser,
    enrichedTransactions,
    activeLoans,
    overdueLoans,
    stats,
    login,
    logout,
    getNextNoRm,
    addBerkas,
    updateBerkas,
    deleteBerkas,
    addUnit,
    updateUnit,
    deleteUnit,
    createPeminjaman,
    processPengembalian,
    resetDemoData,
    exportDatabaseJson,
    importDatabaseJson,
  };
}
