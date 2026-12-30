import React, { useMemo, useState } from 'react';
import {
  Filter,
  Printer,
  RotateCcw,
  Search,
} from 'lucide-react';
import type { EnrichedPeminjaman, UserAccount } from '../types';
import { KondisiBadge, StatusBadge } from '../components/Badge';
import { Modal } from '../components/Modal';
import { formatDateID } from '../utils/dateUtils';
import { exportReportToPdf } from '../utils/exportUtils';

interface RiwayatPageProps {
  user: UserAccount;
  transactions: EnrichedPeminjaman[];
  onQuickReturn: (noRm: string) => void;
  onNotify: (type: 'success' | 'error' | 'warning' | 'info', title: string, desc?: string) => void;
}

type StatusFilterValue = 'Semua' | 'Dipinjam' | 'Terlambat' | 'Dikembalikan';

export const RiwayatPage: React.FC<RiwayatPageProps> = ({
  user,
  transactions,
  onQuickReturn,
  onNotify,
}) => {
  const [keyword, setKeyword] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilterValue>('Semua');
  const [appliedKeyword, setAppliedKeyword] = useState('');
  const [appliedStatus, setAppliedStatus] = useState<StatusFilterValue>('Semua');
  const [detailRow, setDetailRow] = useState<EnrichedPeminjaman | null>(null);
  const [exporting, setExporting] = useState(false);

  const filteredRows = useMemo(() => {
    const q = appliedKeyword.trim().toLowerCase();
    return transactions.filter((row) => {
      if (appliedStatus === 'Terlambat' && !row.isTerlambat) return false;
      if (appliedStatus === 'Dipinjam' && row.status !== 'Dipinjam') return false;
      if (appliedStatus === 'Dikembalikan' && row.status !== 'Dikembalikan') return false;
      if (!q) return true;
      return (
        row.noRm.toLowerCase().includes(q) ||
        row.namaPasien.toLowerCase().includes(q) ||
        row.namaUnit.toLowerCase().includes(q) ||
        row.petugas.toLowerCase().includes(q) ||
        row.statusTampil.toLowerCase().includes(q)
      );
    });
  }, [appliedKeyword, appliedStatus, transactions]);

  const handleApplyFilter = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setAppliedKeyword(keyword);
    setAppliedStatus(statusFilter);
  };

  const handleReset = () => {
    setKeyword('');
    setStatusFilter('Semua');
    setAppliedKeyword('');
    setAppliedStatus('Semua');
  };

  const handlePrintReport = async () => {
    setExporting(true);
    try {
      await exportReportToPdf({
        title: 'Laporan Riwayat Peminjaman Berkas',
        subtitle: 'Seluruh aktivitas peminjaman dan pengembalian berkas rekam medis',
        rows: filteredRows,
        petugasName: user.fullName,
        periodeLabel: 'Sesuai Filter Riwayat',
        statusLabel: appliedStatus === 'Semua' ? 'Semua Status' : appliedStatus,
        filename: 'Riwayat-Peminjaman-SIM-RM.pdf',
      });
      onNotify('success', 'Laporan PDF Dibuat', 'File PDF riwayat peminjaman berhasil diunduh.');
    } catch {
      onNotify('error', 'Gagal Ekspor PDF', 'Terjadi kendala saat membuat file PDF.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Filter Card (Purple Module Theme matching PDF Page 10) */}
      <form
        onSubmit={handleApplyFilter}
        className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs"
      >
        <div className="h-1.5 w-full bg-[#6D44D8]" />
        <div className="flex flex-wrap items-end gap-3 p-5">
          <div className="min-w-[220px] flex-1">
            <label className="mb-1.5 block text-xs font-bold text-slate-700">Cari</label>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={keyword}
                onChange={(e) => {
                  setKeyword(e.target.value);
                  setAppliedKeyword(e.target.value);
                }}
                placeholder="No RM, nama pasien, unit, atau petugas..."
                className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-4 pl-10 text-sm outline-none transition focus:border-[#6D44D8] focus:ring-4 focus:ring-[#6D44D8]/12"
              />
            </div>
          </div>

          <div className="w-full sm:w-48">
            <label className="mb-1.5 block text-xs font-bold text-slate-700">Status</label>
            <select
              value={statusFilter}
              onChange={(e) => {
                const v = e.target.value as StatusFilterValue;
                setStatusFilter(v);
                setAppliedStatus(v);
              }}
              className="w-full cursor-pointer rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-[#6D44D8] focus:ring-4 focus:ring-[#6D44D8]/12"
            >
              <option value="Semua">Semua status</option>
              <option value="Dipinjam">Dipinjam (Aktif)</option>
              <option value="Terlambat">Terlambat (&gt;3 Hari)</option>
              <option value="Dikembalikan">Dikembalikan</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="submit"
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#6D44D8] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#5933BD] active:scale-[0.98]"
            >
              <Filter className="h-4 w-4" />
              <span>FILTER</span>
            </button>
            <button
              type="button"
              onClick={handlePrintReport}
              disabled={exporting}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-[#0B2A5B] transition hover:bg-slate-50 disabled:opacity-60"
            >
              <Printer className="h-4 w-4 text-[#6D44D8]" />
              <span>{exporting ? 'MEMPROSES...' : 'CETAK LAPORAN'}</span>
            </button>
            {(appliedKeyword || appliedStatus !== 'Semua') && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-200"
                title="Reset filter"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            )}
          </div>
        </div>
      </form>

      {/* Table Card */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <h3 className="text-sm font-bold text-[#0B2A5B]">Daftar Riwayat Transaksi</h3>
            <span className="rounded-full bg-purple-50 px-2.5 py-0.5 text-xs font-bold text-[#6D44D8] ring-1 ring-purple-200/70 tabular-nums">
              {filteredRows.length} transaksi
            </span>
          </div>
          <p className="text-xs text-slate-400">Klik baris untuk melihat detail transaksi</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left text-sm">
            <thead>
              <tr className="bg-[#0B2A5B] text-xs font-bold tracking-wide text-white">
                <th className="px-5 py-3">No RM</th>
                <th className="px-4 py-3">Nama Pasien</th>
                <th className="px-4 py-3">Unit Peminjam</th>
                <th className="px-4 py-3">Tanggal Pinjam</th>
                <th className="px-4 py-3">Tanggal Kembali</th>
                <th className="px-4 py-3">Kondisi Kembali</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredRows.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-sm text-slate-400">
                    Tidak ada riwayat transaksi yang cocok dengan filter.
                  </td>
                </tr>
              ) : (
                filteredRows.map((row) => (
                  <tr
                    key={row.id}
                    onClick={() => setDetailRow(row)}
                    className={`cursor-pointer transition-colors ${
                      row.isTerlambat
                        ? 'bg-[#FDF2F2]/80 hover:bg-[#FCE4E6]'
                        : 'hover:bg-[#F5F2FD]'
                    }`}
                  >
                    <td className="px-5 py-3 font-mono text-xs font-bold text-[#0B2A5B] tabular-nums">
                      {row.noRm}
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-800">{row.namaPasien}</td>
                    <td className="px-4 py-3 text-slate-600">{row.namaUnit}</td>
                    <td className="px-4 py-3 text-xs text-slate-600 tabular-nums">
                      {formatDateID(row.tglPinjam)}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600 tabular-nums">
                      {row.tglKembali ? formatDateID(row.tglKembali) : '-'}
                    </td>
                    <td className="px-4 py-3">
                      <KondisiBadge kondisi={row.kondisiKembali} />
                    </td>
                    <td className="px-5 py-3">
                      <StatusBadge status={row.statusTampil} compact />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Transaction Detail Modal */}
      <Modal
        open={Boolean(detailRow)}
        title={detailRow ? `Detail Transaksi ${detailRow.id}` : ''}
        description={detailRow ? `Berkas Rekam Medis No. ${detailRow.noRm}` : undefined}
        onClose={() => setDetailRow(null)}
        maxWidthClass="max-w-lg"
      >
        {detailRow && (
          <div className="space-y-4">
            <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 ring-1 ring-slate-200/80">
              <div>
                <p className="text-xs font-semibold text-slate-500">Status Transaksi</p>
                <p className="mt-0.5 text-sm font-bold text-[#0B2A5B]">
                  Lama pinjam: {detailRow.lamaPinjamHari} hari
                </p>
              </div>
              <StatusBadge status={detailRow.statusTampil} />
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-xl border border-slate-100 bg-white p-3">
                <p className="text-[11px] text-slate-400">Nama Pasien</p>
                <p className="mt-0.5 font-bold text-[#0B2A5B]">{detailRow.namaPasien}</p>
              </div>
              <div className="rounded-xl border border-slate-100 bg-white p-3">
                <p className="text-[11px] text-slate-400">Lokasi Rak</p>
                <p className="mt-0.5 font-mono font-bold text-[#0B2A5B]">{detailRow.lokasiRak}</p>
              </div>
              <div className="rounded-xl border border-slate-100 bg-white p-3">
                <p className="text-[11px] text-slate-400">Unit Peminjam</p>
                <p className="mt-0.5 font-semibold text-slate-800">{detailRow.namaUnit}</p>
              </div>
              <div className="rounded-xl border border-slate-100 bg-white p-3">
                <p className="text-[11px] text-slate-400">Petugas Pencatat</p>
                <p className="mt-0.5 font-semibold text-slate-800">{detailRow.petugas}</p>
              </div>
              <div className="rounded-xl border border-slate-100 bg-white p-3">
                <p className="text-[11px] text-slate-400">Tanggal Pinjam</p>
                <p className="mt-0.5 font-semibold text-slate-800 tabular-nums">
                  {formatDateID(detailRow.tglPinjam)}
                </p>
              </div>
              <div className="rounded-xl border border-slate-100 bg-white p-3">
                <p className="text-[11px] text-slate-400">Tanggal Kembali</p>
                <p className="mt-0.5 font-semibold text-slate-800 tabular-nums">
                  {detailRow.tglKembali ? formatDateID(detailRow.tglKembali) : '-'}
                </p>
              </div>
              <div className="col-span-2 rounded-xl border border-slate-100 bg-white p-3">
                <p className="text-[11px] text-slate-400">Kondisi Kembali</p>
                <div className="mt-1">
                  <KondisiBadge kondisi={detailRow.kondisiKembali} />
                </div>
              </div>
              {detailRow.catatan && (
                <div className="col-span-2 rounded-xl border border-slate-100 bg-slate-50 p-3">
                  <p className="text-[11px] text-slate-400">Catatan</p>
                  <p className="mt-0.5 text-xs text-slate-700">{detailRow.catatan}</p>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              {detailRow.status === 'Dipinjam' && (
                <button
                  type="button"
                  onClick={() => {
                    const rm = detailRow.noRm;
                    setDetailRow(null);
                    onQuickReturn(rm);
                  }}
                  className="cursor-pointer rounded-xl bg-[#1E8E49] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#177239]"
                >
                  Proses Pengembalian
                </button>
              )}
              <button
                type="button"
                onClick={() => setDetailRow(null)}
                className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                Tutup
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
