import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  RotateCcw,
  Search,
} from 'lucide-react';
import type { EnrichedPeminjaman, KondisiBerkas } from '../types';
import type { ActionResult } from '../store/useSimRmStore';
import { formatDateID, formatNoRm, getTodayISO } from '../utils/dateUtils';

interface PengembalianPageProps {
  activeLoans: EnrichedPeminjaman[];
  initialNoRm?: string | null;
  onClearInitialNoRm?: () => void;
  onProcessReturn: (payload: {
    transactionId: string;
    tglKembali: string;
    kondisiKembali: KondisiBerkas;
    catatan?: string;
  }) => ActionResult;
  onNotify: (type: 'success' | 'error' | 'warning' | 'info', title: string, desc?: string) => void;
}

export const PengembalianPage: React.FC<PengembalianPageProps> = ({
  activeLoans,
  initialNoRm,
  onClearInitialNoRm,
  onProcessReturn,
  onNotify,
}) => {
  const [searchRm, setSearchRm] = useState('');
  const [selectedLoan, setSelectedLoan] = useState<EnrichedPeminjaman | null>(null);
  const [tglKembali, setTglKembali] = useState(getTodayISO());
  const [kondisi, setKondisi] = useState<KondisiBerkas>('Baik');
  const [catatan, setCatatan] = useState('');

  useEffect(() => {
    if (!initialNoRm) return;
    const found = activeLoans.find(
      (l) => l.noRm.toUpperCase() === formatNoRm(initialNoRm).toUpperCase()
    );
    if (found) {
      setSelectedLoan(found);
      setSearchRm(found.noRm);
      setTglKembali(getTodayISO());
      setKondisi('Baik');
      setCatatan(found.catatan || '');
    }
    onClearInitialNoRm?.();
  }, [activeLoans, initialNoRm, onClearInitialNoRm]);

  const handleSelectActive = (loan: EnrichedPeminjaman) => {
    setSelectedLoan(loan);
    setSearchRm(loan.noRm);
    setTglKembali(getTodayISO());
    setKondisi('Baik');
    setCatatan(loan.catatan || '');
  };

  const handleCari = () => {
    const raw = searchRm.trim();
    if (!raw) {
      onNotify('warning', 'Masukkan No. RM', 'Isi No. Rekam Medis atau klik dari daftar aktif.');
      return;
    }
    const formatted = formatNoRm(raw);
    const match =
      activeLoans.find((l) => l.noRm.toUpperCase() === formatted.toUpperCase()) ??
      activeLoans.find((l) => l.namaPasien.toLowerCase().includes(raw.toLowerCase()));
    if (!match) {
      setSelectedLoan(null);
      onNotify(
        'error',
        'Tidak Ada Peminjaman Aktif',
        `Berkas dengan No. RM / nama "${raw}" tidak sedang dipinjam.`
      );
      return;
    }
    handleSelectActive(match);
  };

  const handleBatal = () => {
    setSearchRm('');
    setSelectedLoan(null);
    setTglKembali(getTodayISO());
    setKondisi('Baik');
    setCatatan('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLoan) {
      onNotify(
        'warning',
        'Pilih Peminjaman',
        'Cari No. Rekam Medis atau klik salah satu baris pada daftar aktif di sebelah kanan.'
      );
      return;
    }
    const res = onProcessReturn({
      transactionId: selectedLoan.id,
      tglKembali,
      kondisiKembali: kondisi,
      catatan,
    });
    if (res.ok) {
      onNotify('success', 'Pengembalian Berhasil', res.message);
      handleBatal();
    } else {
      onNotify('error', 'Gagal Memproses', res.message);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* Left: Form Pengembalian (Green Theme matching PDF Page 9) */}
      <form
        onSubmit={handleSubmit}
        className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs lg:col-span-7"
      >
        <div className="h-1.5 w-full bg-[#1E8E49]" />
        <div className="p-5 sm:p-6">
          <div className="mb-5">
            <h2 className="text-sm font-bold text-[#0B2A5B]">Formulir Pengembalian Berkas</h2>
            <p className="text-xs text-slate-500">
              Cari No. RM atau klik baris pada daftar aktif, periksa data, lalu tentukan kondisi
              berkas saat kembali.
            </p>
          </div>

          {/* Search No RM Row */}
          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">
              No. Rekam Medis
            </label>
            <div className="flex gap-2.5">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchRm}
                  onChange={(e) => setSearchRm(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleCari();
                    }
                  }}
                  placeholder="Ketik No. RM atau klik daftar aktif di kanan..."
                  className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-4 pl-10 font-mono text-sm text-[#0B2A5B] outline-none transition focus:border-[#1E8E49] focus:ring-4 focus:ring-[#1E8E49]/15"
                />
              </div>
              <button
                type="button"
                onClick={handleCari}
                className="cursor-pointer rounded-xl bg-[#1E8E49] px-6 py-2.5 text-sm font-extrabold tracking-wide text-white shadow-sm transition hover:bg-[#177239] active:scale-[0.98]"
              >
                CARI
              </button>
            </div>
          </div>

          {/* Active Loan Preview Card */}
          <div
            className={`mt-4 rounded-xl border p-4 transition-colors ${
              selectedLoan?.isTerlambat
                ? 'border-rose-200 bg-[#FDF2F2]'
                : selectedLoan
                  ? 'border-emerald-200 bg-[#F2FAF5]'
                  : 'border-slate-200/80 bg-[#F4F7FB]'
            }`}
          >
            <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-3">
              <div>
                <p className="text-[11px] font-semibold text-slate-500">Nama pasien</p>
                <p className="mt-0.5 font-bold text-[#0B2A5B]">
                  {selectedLoan ? selectedLoan.namaPasien : '-'}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold text-slate-500">Unit</p>
                <p className="mt-0.5 font-bold text-[#0B2A5B]">
                  {selectedLoan ? selectedLoan.namaUnit : '-'}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold text-slate-500">Tanggal pinjam</p>
                <p className="mt-0.5 font-bold text-[#0B2A5B] tabular-nums">
                  {selectedLoan ? formatDateID(selectedLoan.tglPinjam) : '-'}
                </p>
              </div>
            </div>

            {selectedLoan?.isTerlambat && (
              <div className="mt-3 flex items-center gap-2 border-t border-rose-200/80 pt-2.5 text-xs font-bold text-[#B81D24]">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>
                  Perhatian: Berkas terlambat kembali ({selectedLoan.lamaPinjamHari} hari sejak
                  tanggal pinjam).
                </span>
              </div>
            )}
          </div>

          {/* Return Details */}
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
                Tanggal kembali
              </label>
              <input
                type="date"
                value={tglKembali}
                onChange={(e) => setTglKembali(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0F213B] outline-none transition focus:border-[#1E8E49] focus:ring-4 focus:ring-[#1E8E49]/15"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
                Kondisi berkas
              </label>
              <select
                value={kondisi}
                onChange={(e) => setKondisi(e.target.value as KondisiBerkas)}
                className="w-full cursor-pointer rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0F213B] outline-none transition focus:border-[#1E8E49] focus:ring-4 focus:ring-[#1E8E49]/15"
              >
                <option value="Baik">Baik</option>
                <option value="Rusak">Rusak</option>
                <option value="Kurang Lengkap">Kurang Lengkap</option>
                <option value="Hilang">Hilang</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
                Catatan kondisi / keterangan <span className="font-normal text-slate-400">(opsional)</span>
              </label>
              <input
                type="text"
                value={catatan}
                onChange={(e) => setCatatan(e.target.value)}
                placeholder="Mis: Sampul baik / ada halaman terlipat..."
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0F213B] outline-none transition focus:border-[#1E8E49] focus:ring-4 focus:ring-[#1E8E49]/15"
              />
            </div>
          </div>

          {/* Action Buttons matching PDF Page 9 */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={!selectedLoan}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#1E8E49] px-6 py-3 text-sm font-extrabold tracking-wide text-white shadow-sm transition hover:bg-[#177239] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <RotateCcw className="h-4 w-4" />
              <span>PROSES PENGEMBALIAN</span>
            </button>
            <button
              type="button"
              onClick={handleBatal}
              className="cursor-pointer rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-50"
            >
              BATAL
            </button>
          </div>

          {/* Success Info Strip from PDF Page 9 */}
          <div className="mt-5 flex items-center gap-2.5 rounded-xl bg-[#E7F6EC] px-3.5 py-2.5 text-xs font-medium text-[#166534] ring-1 ring-[#BBE5C9]">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1E8E49]" />
            <span>
              Setelah disimpan, status berkas kembali <strong>Tersedia</strong> dan dapat dipinjam
              unit lain.
            </span>
          </div>
        </div>
      </form>

      {/* Right: Daftar Peminjaman Aktif */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs lg:col-span-5">
        <div className="h-1.5 w-full bg-[#1E8E49]" />
        <div className="p-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-extrabold text-[#0B2A5B] tabular-nums">
              {activeLoans.length} Berkas Belum Kembali
            </h3>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Merah = lebih dari 3 hari. Klik baris untuk memilih.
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
                        Semua berkas sudah kembali ke rak.
                      </td>
                    </tr>
                  ) : (
                    activeLoans.map((loan) => {
                      const isSelected = selectedLoan?.id === loan.id;
                      return (
                        <tr
                          key={loan.id}
                          onClick={() => handleSelectActive(loan)}
                          className={`cursor-pointer transition-colors ${
                            isSelected
                              ? 'bg-[#E7F6EC] text-[#166534] ring-1 ring-inset ring-[#1E8E49]/50'
                              : loan.isTerlambat
                                ? 'bg-[#FDF2F2] text-[#B81D24] hover:bg-[#FCE4E6]'
                                : 'hover:bg-[#F2F6FC]'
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
                                isSelected
                                  ? 'text-[#1E8E49]'
                                  : loan.isTerlambat
                                    ? 'text-[#B81D24]'
                                    : 'text-slate-400'
                              }`}
                            >
                              {loan.lamaPinjamHari} hr
                            </div>
                          </td>
                        </tr>
                      );
                    })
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
