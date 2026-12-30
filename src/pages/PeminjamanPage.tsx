import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  FileOutput,
  Search,
  UserCheck,
  XCircle,
} from 'lucide-react';
import type {
  BerkasRecord,
  EnrichedPeminjaman,
  UnitRecord,
  UserAccount,
} from '../types';
import type { ActionResult } from '../store/useSimRmStore';
import { StatusBadge } from '../components/Badge';
import { formatDateID, formatNoRm, getTodayISO } from '../utils/dateUtils';

interface PeminjamanPageProps {
  user: UserAccount;
  berkasList: BerkasRecord[];
  unitList: UnitRecord[];
  activeLoans: EnrichedPeminjaman[];
  onCreate: (payload: {
    noRm: string;
    kodeUnit: string;
    tglPinjam: string;
    petugas: string;
    catatan?: string;
  }) => ActionResult;
  onJumpToReturn: (noRm: string) => void;
  onNotify: (type: 'success' | 'error' | 'warning' | 'info', title: string, desc?: string) => void;
}

export const PeminjamanPage: React.FC<PeminjamanPageProps> = ({
  user,
  berkasList,
  unitList,
  activeLoans,
  onCreate,
  onJumpToReturn,
  onNotify,
}) => {
  const [searchRm, setSearchRm] = useState('');
  const [showSuggest, setShowSuggest] = useState(false);
  const [foundBerkas, setFoundBerkas] = useState<BerkasRecord | null>(null);
  const [kodeUnit, setKodeUnit] = useState(unitList[0]?.kodeUnit ?? '');
  const [tglPinjam, setTglPinjam] = useState(getTodayISO());
  const [catatan, setCatatan] = useState('');

  const suggestions = useMemo(() => {
    const q = searchRm.trim().toLowerCase();
    const list = berkasList.filter((b) =>
      !q
        ? true
        : b.noRm.toLowerCase().includes(q) || b.namaPasien.toLowerCase().includes(q)
    );
    return list.slice(0, 6);
  }, [berkasList, searchRm]);

  const handleCari = (overrideRm?: string) => {
    const raw = (overrideRm ?? searchRm).trim();
    if (!raw) {
      onNotify('warning', 'Masukkan No. RM', 'Isi No. Rekam Medis terlebih dahulu untuk mencari.');
      return;
    }
    const formatted = formatNoRm(raw);
    const match =
      berkasList.find((b) => b.noRm.toUpperCase() === formatted.toUpperCase()) ??
      berkasList.find((b) => b.namaPasien.toLowerCase() === raw.toLowerCase());

    if (!match) {
      setFoundBerkas(null);
      onNotify('error', 'Berkas Tidak Ditemukan', `No. RM "${raw}" belum terdaftar di Data Berkas.`);
      return;
    }
    setFoundBerkas(match);
    setSearchRm(match.noRm);
    setShowSuggest(false);
    if (match.status === 'Dipinjam') {
      onNotify(
        'warning',
        'Berkas Sedang Dipinjam',
        `Berkas ${match.noRm} (${match.namaPasien}) belum dikembalikan. Pilih berkas lain yang Tersedia.`
      );
    }
  };

  const handleBatal = () => {
    setSearchRm('');
    setFoundBerkas(null);
    setTglPinjam(getTodayISO());
    setCatatan('');
    setShowSuggest(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!foundBerkas) {
      onNotify(
        'warning',
        'Cari Berkas Dulu',
        'Masukkan No. Rekam Medis dan klik tombol CARI terlebih dahulu.'
      );
      return;
    }
    const res = onCreate({
      noRm: foundBerkas.noRm,
      kodeUnit,
      tglPinjam,
      petugas: user.displayName,
      catatan,
    });
    if (res.ok) {
      onNotify('success', 'Peminjaman Tersimpan', res.message);
      handleBatal();
    } else {
      onNotify('error', 'Gagal Meminjam', res.message);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* Left: Form Peminjaman (Gold Theme matching PDF Page 8) */}
      <form
        onSubmit={handleSubmit}
        className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs lg:col-span-7"
      >
        <div className="h-1.5 w-full bg-[#F2C200]" />
        <div className="p-5 sm:p-6">
          <div className="mb-5">
            <h2 className="text-sm font-bold text-[#0B2A5B]">Formulir Peminjaman Berkas</h2>
            <p className="text-xs text-slate-500">
              Cari No. Rekam Medis, pastikan identitas pasien sesuai, lalu pilih unit tujuan.
            </p>
          </div>

          {/* Search No RM Row */}
          <div className="relative">
            <label className="mb-1.5 block text-xs font-bold text-slate-700">
              No. Rekam Medis
            </label>
            <div className="flex gap-2.5">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchRm}
                  onFocus={() => setShowSuggest(true)}
                  onBlur={() => setTimeout(() => setShowSuggest(false), 160)}
                  onChange={(e) => {
                    setSearchRm(e.target.value);
                    setShowSuggest(true);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleCari();
                    }
                  }}
                  placeholder="Ketik No. RM (mis: 000006) atau nama pasien..."
                  className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-4 pl-10 font-mono text-sm text-[#0B2A5B] outline-none transition focus:border-[#E5B300] focus:ring-4 focus:ring-[#F2C200]/20"
                />
              </div>
              <button
                type="button"
                onClick={() => handleCari()}
                className="cursor-pointer rounded-xl bg-[#F2C200] px-6 py-2.5 text-sm font-extrabold tracking-wide text-[#0B2A5B] shadow-sm transition hover:bg-[#E5B300] active:scale-[0.98]"
              >
                CARI
              </button>
            </div>

            {/* Quick Autocomplete Suggestions */}
            {showSuggest && suggestions.length > 0 && (
              <div className="absolute right-0 left-0 z-20 mt-1.5 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
                <div className="bg-slate-50 px-3 py-1.5 text-[10px] font-bold tracking-wider text-slate-500 uppercase">
                  Pilih cepat berkas
                </div>
                {suggestions.map((b) => (
                  <button
                    key={b.noRm}
                    type="button"
                    onMouseDown={() => handleCari(b.noRm)}
                    className="flex w-full cursor-pointer items-center justify-between px-3.5 py-2 text-left text-xs transition hover:bg-[#FEF5CC]/60"
                  >
                    <span className="flex items-center gap-2.5">
                      <span className="font-mono font-bold text-[#0B2A5B]">{b.noRm}</span>
                      <span className="font-semibold text-slate-700">{b.namaPasien}</span>
                      <span className="text-slate-400">· Rak {b.lokasiRak}</span>
                    </span>
                    <StatusBadge status={b.status} compact />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Patient Preview Box (matching subtle cool tint box in PDF Page 8) */}
          <div
            className={`mt-4 rounded-xl border p-4 transition-colors ${
              foundBerkas?.status === 'Dipinjam'
                ? 'border-rose-200 bg-[#FDF2F2]'
                : foundBerkas
                  ? 'border-emerald-200 bg-[#F2FAF5]'
                  : 'border-slate-200/80 bg-[#F4F7FB]'
            }`}
          >
            <div className="grid grid-cols-1 gap-2.5 text-sm sm:grid-cols-3">
              <div>
                <p className="text-[11px] font-semibold text-slate-500">Nama pasien</p>
                <p className="mt-0.5 font-bold text-[#0B2A5B]">
                  {foundBerkas ? foundBerkas.namaPasien : '-'}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold text-slate-500">Status berkas</p>
                <div className="mt-0.5">
                  {foundBerkas ? (
                    <StatusBadge status={foundBerkas.status} compact />
                  ) : (
                    <span className="font-bold text-slate-400">-</span>
                  )}
                </div>
              </div>
              <div>
                <p className="text-[11px] font-semibold text-slate-500">Lokasi rak</p>
                <p className="mt-0.5 font-mono font-bold text-[#0B2A5B]">
                  {foundBerkas ? foundBerkas.lokasiRak : '-'}
                </p>
              </div>
            </div>
            {foundBerkas?.status === 'Dipinjam' && (
              <div className="mt-3 flex items-center justify-between gap-2 border-t border-rose-200/80 pt-2.5 text-xs font-semibold text-[#B81D24]">
                <span className="flex items-center gap-1.5">
                  <XCircle className="h-4 w-4 shrink-0" />
                  Berkas ini sedang dipinjam dan belum dapat dipinjam lagi.
                </span>
                <button
                  type="button"
                  onClick={() => onJumpToReturn(foundBerkas.noRm)}
                  className="shrink-0 cursor-pointer underline hover:text-rose-900"
                >
                  Proses kembali →
                </button>
              </div>
            )}
          </div>

          {/* Unit Tujuan & Tanggal Pinjam */}
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">Unit tujuan</label>
              <select
                value={kodeUnit}
                onChange={(e) => setKodeUnit(e.target.value)}
                className="w-full cursor-pointer rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0F213B] outline-none transition focus:border-[#E5B300] focus:ring-4 focus:ring-[#F2C200]/20"
              >
                {unitList.map((u) => (
                  <option key={u.kodeUnit} value={u.kodeUnit}>
                    {u.namaUnit} ({u.kodeUnit})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
                Tanggal pinjam
              </label>
              <input
                type="date"
                value={tglPinjam}
                onChange={(e) => setTglPinjam(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0F213B] outline-none transition focus:border-[#E5B300] focus:ring-4 focus:ring-[#F2C200]/20"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">Petugas</label>
              <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-100/90 px-3.5 py-2.5 text-sm font-semibold text-slate-700">
                <UserCheck className="h-4 w-4 text-[#0B2A5B]" />
                <span>{user.displayName}</span>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
                Catatan <span className="font-normal text-slate-400">(opsional)</span>
              </label>
              <input
                type="text"
                value={catatan}
                onChange={(e) => setCatatan(e.target.value)}
                placeholder="Keperluan pemeriksaan / keterangan"
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0F213B] outline-none transition focus:border-[#E5B300] focus:ring-4 focus:ring-[#F2C200]/20"
              />
            </div>
          </div>

          {/* Action Buttons matching PDF Page 8 */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={!foundBerkas || foundBerkas.status === 'Dipinjam'}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#F2C200] px-6 py-3 text-sm font-extrabold tracking-wide text-[#0B2A5B] shadow-sm transition hover:bg-[#E5B300] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <FileOutput className="h-4 w-4" />
              <span>SIMPAN PEMINJAMAN</span>
            </button>
            <button
              type="button"
              onClick={handleBatal}
              className="cursor-pointer rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-50"
            >
              BATAL
            </button>
          </div>

          {/* Info Callouts from PDF Page 8 */}
          <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div className="flex items-center gap-2.5 rounded-xl bg-[#FFF8DC] px-3.5 py-2.5 text-xs font-medium text-[#7A5600] ring-1 ring-[#F4DE7E]/80">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#B88B00]" />
              <span>Status berkas otomatis menjadi Dipinjam.</span>
            </div>
            <div className="flex items-center gap-2.5 rounded-xl bg-[#FDF2F2] px-3.5 py-2.5 text-xs font-medium text-[#B81D24] ring-1 ring-rose-200/80">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>Lebih dari 3 hari belum kembali: ditandai merah.</span>
            </div>
          </div>
        </div>
      </form>

      {/* Right: Peminjaman Aktif Panel */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs lg:col-span-5">
        <div className="h-1.5 w-full bg-[#B81D24]" />
        <div className="flex flex-col p-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-extrabold text-[#0B2A5B] tabular-nums">
              {activeLoans.length} Peminjaman Aktif
            </h3>
            {activeLoans.some((a) => a.isTerlambat) && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#FDECEC] px-2.5 py-0.5 text-[11px] font-bold text-[#B81D24]">
                <AlertTriangle className="h-3 w-3" />
                {activeLoans.filter((a) => a.isTerlambat).length} terlambat
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Merah = lebih dari 3 hari. Klik baris untuk memproses pengembalian.
          </p>

          <div className="mt-4 overflow-hidden rounded-xl border border-slate-200/80">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="bg-[#0B2A5B] text-[11px] font-bold text-white">
                    <th className="px-2.5 py-2.5 whitespace-nowrap">No RM</th>
                    <th className="px-2.5 py-2.5 whitespace-nowrap">Nama</th>
                    <th className="px-2.5 py-2.5 whitespace-nowrap">Unit</th>
                    <th className="px-2.5 py-2.5 text-right whitespace-nowrap">Tanggal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {activeLoans.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-4 py-10 text-center text-slate-400">
                        Tidak ada berkas yang sedang dipinjam.
                      </td>
                    </tr>
                  ) : (
                    activeLoans.map((loan) => (
                      <tr
                        key={loan.id}
                        onClick={() => onJumpToReturn(loan.noRm)}
                        title="Klik untuk membuka halaman Pengembalian"
                        className={`cursor-pointer transition-colors ${
                          loan.isTerlambat
                            ? 'bg-[#FDF2F2] text-[#B81D24] hover:bg-[#FCE4E6]'
                            : 'hover:bg-[#FEF5CC]/40'
                        }`}
                      >
                        <td className="px-2.5 py-2.5 font-mono font-bold tabular-nums whitespace-nowrap">
                          {loan.noRm}
                        </td>
                        <td className="px-2.5 py-2.5 font-semibold whitespace-nowrap">{loan.namaPasien}</td>
                        <td className="px-2.5 py-2.5 max-w-[110px] truncate">{loan.namaUnit}</td>
                        <td className="px-2.5 py-2.5 text-right tabular-nums whitespace-nowrap">
                          <div className="font-semibold">{formatDateID(loan.tglPinjam)}</div>
                          <div
                            className={`text-[10px] font-bold ${
                              loan.isTerlambat ? 'text-[#B81D24]' : 'text-slate-400'
                            }`}
                          >
                            {loan.lamaPinjamHari} hr
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
