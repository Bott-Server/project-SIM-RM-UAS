import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Clock,
  Download,
  FileDown,
  FileSpreadsheet,
  Printer,
} from 'lucide-react';
import type { EnrichedPeminjaman, UnitRecord, UserAccount } from '../types';
import { BrandLogo } from '../components/BrandLogo';
import { KondisiBadge, StatusBadge } from '../components/Badge';
import { PROJECT_INFO } from '../data/seedData';
import { formatDateID, formatDateLongID, getTodayISO } from '../utils/dateUtils';
import { exportReportToCsv, exportReportToPdf } from '../utils/exportUtils';

interface LaporanPageProps {
  user: UserAccount;
  transactions: EnrichedPeminjaman[];
  unitList: UnitRecord[];
  onNotify: (type: 'success' | 'error' | 'warning' | 'info', title: string, desc?: string) => void;
}

export const LaporanPage: React.FC<LaporanPageProps> = ({
  user,
  transactions,
  unitList,
  onNotify,
}) => {
  const [dariTanggal, setDariTanggal] = useState('2026-11-01');
  const [sampaiTanggal, setSampaiTanggal] = useState(getTodayISO());
  const [unitFilter, setUnitFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const [applied, setApplied] = useState({
    dari: '2026-11-01',
    sampai: getTodayISO(),
    unit: 'ALL',
    status: 'ALL',
  });
  const [exporting, setExporting] = useState(false);

  const reportRows = useMemo(() => {
    return transactions.filter((row) => {
      if (applied.dari && row.tglPinjam < applied.dari) return false;
      if (applied.sampai && row.tglPinjam > applied.sampai) return false;
      if (applied.unit !== 'ALL' && row.kodeUnit !== applied.unit) return false;
      if (applied.status === 'Dipinjam' && row.status !== 'Dipinjam') return false;
      if (applied.status === 'Terlambat' && !row.isTerlambat) return false;
      if (applied.status === 'Dikembalikan' && row.status !== 'Dikembalikan') return false;
      return true;
    });
  }, [applied, transactions]);

  const summary = useMemo(() => {
    const total = reportRows.length;
    const belumKembali = reportRows.filter((r) => r.status === 'Dipinjam').length;
    const terlambat = reportRows.filter((r) => r.isTerlambat).length;
    const sudahKembali = reportRows.filter((r) => r.status === 'Dikembalikan').length;
    return { total, belumKembali, terlambat, sudahKembali };
  }, [reportRows]);

  const unitLabel =
    applied.unit === 'ALL'
      ? 'Semua unit'
      : unitList.find((u) => u.kodeUnit === applied.unit)?.namaUnit ?? applied.unit;

  const statusLabel =
    applied.status === 'ALL'
      ? 'Semua status'
      : applied.status === 'Terlambat'
        ? 'Terlambat (>3 Hari)'
        : applied.status;

  const periodeText = `${formatDateID(applied.dari)} s.d. ${formatDateID(applied.sampai)}`;

  const handleTampilkan = (e: React.FormEvent) => {
    e.preventDefault();
    if (dariTanggal && sampaiTanggal && dariTanggal > sampaiTanggal) {
      onNotify(
        'warning',
        'Rentang Tanggal Tidak Valid',
        'Tanggal awal tidak boleh melebihi tanggal akhir.'
      );
      return;
    }
    setApplied({
      dari: dariTanggal,
      sampai: sampaiTanggal,
      unit: unitFilter,
      status: statusFilter,
    });
    onNotify('info', 'Laporan Diperbarui', `Menampilkan data periode ${formatDateID(dariTanggal)} s.d. ${formatDateID(sampaiTanggal)}.`);
  };

  const handleExportPdf = async () => {
    setExporting(true);
    try {
      await exportReportToPdf({
        title: 'Laporan Peminjaman & Pengembalian Berkas',
        rows: reportRows,
        petugasName: user.fullName,
        periodeLabel: periodeText,
        unitLabel,
        statusLabel,
        filename: `Laporan-SIM-RM-${applied.dari}_sd_${applied.sampai}.pdf`,
      });
      onNotify('success', 'PDF Berhasil Diekspor', 'File laporan PDF dengan kop Rumah Sakit STIKES Hang Tuah Surabaya telah diunduh.');
    } catch {
      onNotify('error', 'Gagal Ekspor PDF', 'Terjadi kesalahan saat membuat dokumen PDF.');
    } finally {
      setExporting(false);
    }
  };

  const handleExportCsv = () => {
    exportReportToCsv(reportRows, `Laporan-SIM-RM-${applied.dari}_sd_${applied.sampai}.csv`);
    onNotify('success', 'CSV Berhasil Diunduh', 'Data laporan siap dibuka di Microsoft Excel.');
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-5">
      {/* Filter Card (Deep Blue Module Theme matching PDF Page 11) */}
      <form
        onSubmit={handleTampilkan}
        className="no-print overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs"
      >
        <div className="h-1.5 w-full bg-[#0F4C9C]" />
        <div className="p-5 sm:p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
                Dari tanggal
              </label>
              <input
                type="date"
                value={dariTanggal}
                onChange={(e) => setDariTanggal(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-[#0F4C9C] focus:ring-4 focus:ring-[#0F4C9C]/12"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
                Sampai tanggal
              </label>
              <input
                type="date"
                value={sampaiTanggal}
                onChange={(e) => setSampaiTanggal(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-[#0F4C9C] focus:ring-4 focus:ring-[#0F4C9C]/12"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">Unit</label>
              <select
                value={unitFilter}
                onChange={(e) => setUnitFilter(e.target.value)}
                className="w-full cursor-pointer rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-[#0F4C9C] focus:ring-4 focus:ring-[#0F4C9C]/12"
              >
                <option value="ALL">Semua unit</option>
                {unitList.map((u) => (
                  <option key={u.kodeUnit} value={u.kodeUnit}>
                    {u.namaUnit}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">Status</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full cursor-pointer rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-[#0F4C9C] focus:ring-4 focus:ring-[#0F4C9C]/12"
              >
                <option value="ALL">Semua status</option>
                <option value="Dipinjam">Belum Kembali (Dipinjam)</option>
                <option value="Terlambat">Terlambat (&gt;3 Hari)</option>
                <option value="Dikembalikan">Sudah Kembali</option>
              </select>
            </div>
          </div>

          {/* Action Buttons matching PDF Page 11: TAMPILKAN DATA / CETAK / EXPORT PDF (+ CSV) */}
          <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t border-slate-100 pt-5">
            <button
              type="submit"
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#0F4C9C] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#0B3B7B] active:scale-[0.98]"
            >
              <BarChart3 className="h-4 w-4" />
              <span>TAMPILKAN DATA</span>
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-bold text-[#0B2A5B] transition hover:bg-slate-50"
            >
              <Printer className="h-4 w-4 text-[#0F4C9C]" />
              <span>CETAK</span>
            </button>
            <button
              type="button"
              onClick={handleExportPdf}
              disabled={exporting}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#B81D24]/30 bg-[#FDF2F2] px-5 py-2.5 text-sm font-bold text-[#B81D24] transition hover:bg-[#FCE4E6] disabled:opacity-60"
            >
              {exporting ? (
                <Download className="h-4 w-4 animate-bounce" />
              ) : (
                <FileDown className="h-4 w-4" />
              )}
              <span>{exporting ? 'MENYIAPKAN PDF...' : 'EXPORT PDF'}</span>
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-bold text-emerald-700 transition hover:bg-emerald-100"
            >
              <FileSpreadsheet className="h-4 w-4" />
              <span>CSV</span>
            </button>
          </div>
        </div>
      </form>

      {/* Official Print-Only Letterhead */}
      <div className="print-only mb-4 border-b-2 border-[#0B2A5B] pb-3">
        <div className="flex items-center gap-4">
          <BrandLogo size={68} badge={false} />
          <div>
            <h1 className="text-lg font-extrabold tracking-tight text-[#0B2A5B] uppercase">
              {PROJECT_INFO.institution}
            </h1>
            <p className="text-xs font-semibold text-slate-700">
              {PROJECT_INFO.program} · Unit Rekam Medis
            </p>
            <p className="text-[11px] text-slate-500">
              {PROJECT_INFO.appName} — {PROJECT_INFO.appSubtitle}
            </p>
          </div>
        </div>
        <div className="mt-3 text-center">
          <h2 className="text-sm font-extrabold text-[#0B2A5B] uppercase">
            Laporan Peminjaman &amp; Pengembalian Berkas Rekam Medis
          </h2>
          <p className="text-xs text-slate-600">
            Periode: {periodeText} · Unit: {unitLabel} · Status: {statusLabel}
          </p>
        </div>
      </div>

      {/* Report Summary & Table Card */}
      <div className="print-shadow-none overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
        {/* Verbatim-style summary bar from PDF Page 11 */}
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 bg-[#F4F7FB] px-5 py-4 lg:flex-row lg:items-center">
          <p className="text-sm font-extrabold text-[#0B2A5B] tabular-nums">
            {summary.total} transaksi, {summary.belumKembali} belum kembali,{' '}
            {summary.sudahKembali} sudah kembali{' '}
            <span className="font-semibold text-slate-500">({periodeText})</span>
          </p>

          <div className="no-print flex flex-wrap items-center gap-2 text-xs font-bold tabular-nums">
            <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[#0B2A5B] ring-1 ring-slate-200">
              <Clock className="h-3.5 w-3.5 text-[#E5B300]" />
              {summary.belumKembali} dipinjam
            </span>
            {summary.terlambat > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#FDECEC] px-2.5 py-1 text-[#B81D24] ring-1 ring-rose-200">
                <AlertTriangle className="h-3.5 w-3.5" />
                {summary.terlambat} terlambat
              </span>
            )}
            <span className="inline-flex items-center gap-1 rounded-full bg-[#E7F6EC] px-2.5 py-1 text-[#166534] ring-1 ring-emerald-200">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {summary.sudahKembali} kembali
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="bg-[#0B2A5B] text-[11px] font-bold tracking-wide text-white uppercase">
                <th className="px-3 py-3 text-center whitespace-nowrap">No</th>
                <th className="px-3 py-3 whitespace-nowrap">No RM</th>
                <th className="px-3 py-3 whitespace-nowrap">Nama Pasien</th>
                <th className="px-3 py-3 whitespace-nowrap">Unit</th>
                <th className="px-3 py-3 whitespace-nowrap">Tgl Pinjam</th>
                <th className="px-3 py-3 whitespace-nowrap">Tgl Kembali</th>
                <th className="px-3 py-3 whitespace-nowrap">Kondisi</th>
                <th className="px-3 py-3 text-center whitespace-nowrap">Durasi</th>
                <th className="px-3 py-3 whitespace-nowrap">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {reportRows.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-5 py-12 text-center text-sm text-slate-400">
                    Tidak ada transaksi pada periode / filter yang dipilih.
                  </td>
                </tr>
              ) : (
                reportRows.map((row, idx) => (
                  <tr
                    key={row.id}
                    className={
                      row.isTerlambat
                        ? 'bg-[#FDF2F2]/80 hover:bg-[#FCE4E6]'
                        : 'hover:bg-[#F2F6FC]/70'
                    }
                  >
                    <td className="px-3 py-3 text-center text-xs text-slate-500 tabular-nums whitespace-nowrap">
                      {idx + 1}
                    </td>
                    <td className="px-3 py-3 font-mono text-xs font-bold text-[#0B2A5B] tabular-nums whitespace-nowrap">
                      {row.noRm}
                    </td>
                    <td className="px-3 py-3 font-semibold text-slate-800 whitespace-nowrap">{row.namaPasien}</td>
                    <td className="px-3 py-3 text-xs text-slate-600 whitespace-nowrap">{row.namaUnit}</td>
                    <td className="px-3 py-3 text-xs text-slate-600 tabular-nums whitespace-nowrap">
                      {formatDateID(row.tglPinjam)}
                    </td>
                    <td className="px-3 py-3 text-xs text-slate-600 tabular-nums whitespace-nowrap">
                      {row.tglKembali ? formatDateID(row.tglKembali) : '-'}
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap">
                      <KondisiBadge kondisi={row.kondisiKembali} />
                    </td>
                    <td
                      className={`px-3 py-3 text-center text-xs font-semibold tabular-nums whitespace-nowrap ${
                        row.isTerlambat ? 'text-[#B81D24]' : 'text-slate-600'
                      }`}
                    >
                      {row.lamaPinjamHari} hr
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap">
                      <StatusBadge status={row.statusTampil} compact />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Print-Only Signature Block */}
      <div className="print-only mt-10 flex justify-end">
        <div className="w-64 text-xs text-slate-800">
          <p>Surabaya, {formatDateLongID(getTodayISO())}</p>
          <p className="mt-0.5">Petugas Rekam Medis,</p>
          <div className="h-16" />
          <p className="border-b border-[#0B2A5B] pb-0.5 font-bold text-[#0B2A5B]">
            {user.fullName}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">{PROJECT_INFO.program}</p>
        </div>
      </div>
    </div>
  );
};
