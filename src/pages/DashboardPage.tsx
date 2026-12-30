import React, { useMemo } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Clock,
  FileOutput,
  FolderOpen,
  FolderPlus,
  RotateCcw,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { EnrichedPeminjaman, PageId, UserAccount } from '../types';
import { StatusBadge } from '../components/Badge';
import { formatDateID, formatDateLongID, getTodayISO } from '../utils/dateUtils';

interface DashboardPageProps {
  user: UserAccount;
  stats: {
    totalBerkas: number;
    berkasTersedia: number;
    berkasDipinjam: number;
    totalTerlambat: number;
    totalUnit: number;
    totalTransaksi: number;
  };
  recentTransactions: EnrichedPeminjaman[];
  allTransactions: EnrichedPeminjaman[];
  onNavigate: (page: PageId) => void;
  onQuickReturn: (noRm: string) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  user,
  stats,
  recentTransactions,
  allTransactions,
  onNavigate,
  onQuickReturn,
}) => {
  const unitChartData = useMemo(() => {
    const counts = new Map<string, number>();
    for (const trx of allTransactions) {
      counts.set(trx.namaUnit, (counts.get(trx.namaUnit) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([name, jumlah]) => ({
        name: name.length > 16 ? name.slice(0, 14) + '…' : name,
        fullName: name,
        jumlah,
      }))
      .sort((a, b) => b.jumlah - a.jumlah)
      .slice(0, 6);
  }, [allTransactions]);

  const dipinjamNormal = Math.max(0, stats.berkasDipinjam - stats.totalTerlambat);

  const donutData = useMemo(
    () =>
      [
        { name: 'Tersedia', value: stats.berkasTersedia, color: '#1E8E49' },
        { name: 'Dipinjam', value: dipinjamNormal, color: '#F2C200' },
        { name: 'Terlambat', value: stats.totalTerlambat, color: '#B81D24' },
      ].filter((d) => d.value > 0),
    [dipinjamNormal, stats.berkasTersedia, stats.totalTerlambat]
  );

  return (
    <div className="space-y-6">
      {/* Greeting Header Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:flex-row sm:items-center sm:p-6">
        <div>
          <p className="text-xs font-semibold tracking-wide text-slate-400 uppercase">
            {formatDateLongID(getTodayISO())}
          </p>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-[#0B2A5B]">
            Selamat datang, {user.displayName}!
          </h2>
          {stats.totalTerlambat > 0 ? (
            <p className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-medium text-[#B81D24]">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              Ada <strong>{stats.totalTerlambat}</strong> berkas belum kembali lebih dari 3 hari.
            </p>
          ) : (
            <p className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-medium text-[#1E8E49]">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              Semua peminjaman berkas terpantau aman dan tepat waktu.
            </p>
          )}
        </div>

        {/* Quick Actions matching PDF */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('peminjaman')}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#F2C200] px-4 py-2.5 text-sm font-bold text-[#0B2A5B] shadow-sm transition hover:bg-[#E5B300] active:scale-[0.98]"
          >
            <FileOutput className="h-4 w-4" />
            <span>Peminjaman baru</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('pengembalian')}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#1E8E49] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#177239] active:scale-[0.98]"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Pengembalian berkas</span>
          </button>
        </div>
      </div>

      {/* KPI Cards (Faithful left accent bars from PDF Page 5 + Terlambat highlight) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <button
          type="button"
          onClick={() => onNavigate('berkas')}
          className="group relative cursor-pointer overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 text-left shadow-xs transition hover:-translate-y-0.5 hover:shadow-md"
        >
          <span className="absolute top-0 bottom-0 left-0 w-1.5 bg-[#0B2A5B]" />
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500">Total Berkas</p>
              <p className="mt-2 text-3xl font-extrabold tracking-tight text-[#0B2A5B] tabular-nums">
                {stats.totalBerkas}
              </p>
              <p className="mt-1 text-xs text-slate-400">Jumlah seluruh berkas terdaftar</p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E7EEF8] text-[#0B2A5B] transition group-hover:scale-105">
              <FolderOpen className="h-5 w-5" />
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('berkas')}
          className="group relative cursor-pointer overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 text-left shadow-xs transition hover:-translate-y-0.5 hover:shadow-md"
        >
          <span className="absolute top-0 bottom-0 left-0 w-1.5 bg-[#1E8E49]" />
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500">Berkas Tersedia</p>
              <p className="mt-2 text-3xl font-extrabold tracking-tight text-[#1E8E49] tabular-nums">
                {stats.berkasTersedia}
              </p>
              <p className="mt-1 text-xs text-slate-400">Tersedia di rak penyimpanan</p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E7F6EC] text-[#1E8E49] transition group-hover:scale-105">
              <CheckCircle2 className="h-5 w-5" />
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('pengembalian')}
          className="group relative cursor-pointer overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 text-left shadow-xs transition hover:-translate-y-0.5 hover:shadow-md"
        >
          <span className="absolute top-0 bottom-0 left-0 w-1.5 bg-[#E5B300]" />
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500">Berkas Dipinjam</p>
              <p className="mt-2 text-3xl font-extrabold tracking-tight text-[#B88B00] tabular-nums">
                {stats.berkasDipinjam}
              </p>
              <p className="mt-1 text-xs text-slate-400">Sedang digunakan di unit</p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FEF5CC] text-[#9A6B00] transition group-hover:scale-105">
              <Clock className="h-5 w-5" />
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('pengembalian')}
          className={`group relative cursor-pointer overflow-hidden rounded-2xl border p-5 text-left shadow-xs transition hover:-translate-y-0.5 hover:shadow-md ${
            stats.totalTerlambat > 0
              ? 'border-rose-200 bg-[#FDF2F2]'
              : 'border-slate-200/80 bg-white'
          }`}
        >
          <span className="absolute top-0 bottom-0 left-0 w-1.5 bg-[#B81D24]" />
          <div className="flex items-start justify-between">
            <div>
              <p
                className={`text-xs font-semibold ${
                  stats.totalTerlambat > 0 ? 'text-[#B81D24]' : 'text-slate-500'
                }`}
              >
                Terlambat (&gt;3 Hari)
              </p>
              <p className="mt-2 text-3xl font-extrabold tracking-tight text-[#B81D24] tabular-nums">
                {stats.totalTerlambat}
              </p>
              <p
                className={`mt-1 text-xs ${
                  stats.totalTerlambat > 0 ? 'text-rose-700/80' : 'text-slate-400'
                }`}
              >
                {stats.totalTerlambat > 0 ? 'Klik untuk tindak lanjut' : 'Tidak ada keterlambatan'}
              </p>
            </div>
            <div
              className={`flex h-11 w-11 items-center justify-center rounded-xl transition group-hover:scale-105 ${
                stats.totalTerlambat > 0
                  ? 'bg-[#B81D24] text-white'
                  : 'bg-[#FDECEC] text-[#B81D24]'
              }`}
            >
              <AlertTriangle className="h-5 w-5" />
            </div>
          </div>
        </button>
      </div>

      {/* Peminjaman Terbaru Table (Signature table from PDF Page 1 & 5) */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div>
            <h3 className="text-base font-bold text-[#0B2A5B]">Peminjaman terbaru</h3>
            <p className="text-xs text-slate-500">
              Menampilkan {recentTransactions.length} aktivitas peminjaman dan pengembalian terakhir
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate('berkas')}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <FolderPlus className="h-3.5 w-3.5 text-[#1D6FD6]" />
              Tambah berkas
            </button>
            <button
              type="button"
              onClick={() => onNavigate('riwayat')}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#E7EEF8] px-3 py-1.5 text-xs font-bold text-[#0B2A5B] transition hover:bg-[#d5e3f5]"
            >
              Lihat semua
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="bg-[#0B2A5B] text-[11px] font-bold tracking-wide text-white uppercase">
                <th className="px-4 py-3 whitespace-nowrap">No RM</th>
                <th className="px-3 py-3 whitespace-nowrap">Pasien</th>
                <th className="px-3 py-3 whitespace-nowrap">Unit</th>
                <th className="px-3 py-3 whitespace-nowrap">Tgl Pinjam</th>
                <th className="px-3 py-3 whitespace-nowrap">Tgl Kembali</th>
                <th className="px-3 py-3 whitespace-nowrap">Durasi</th>
                <th className="px-3 py-3 whitespace-nowrap">Status</th>
                <th className="px-4 py-3 text-right whitespace-nowrap">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentTransactions.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-5 py-10 text-center text-sm text-slate-400">
                    Belum ada transaksi peminjaman tercatat.
                  </td>
                </tr>
              ) : (
                recentTransactions.map((row) => (
                  <tr
                    key={row.id}
                    className={`transition-colors ${
                      row.isTerlambat
                        ? 'bg-[#FDF2F2]/80 hover:bg-[#FDECEC]'
                        : 'hover:bg-[#F2F6FC]/70'
                    }`}
                  >
                    <td className="px-4 py-3 font-mono text-xs font-bold text-[#0B2A5B] tabular-nums whitespace-nowrap">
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
                    <td
                      className={`px-3 py-3 text-xs font-semibold tabular-nums whitespace-nowrap ${
                        row.isTerlambat ? 'text-[#B81D24]' : 'text-slate-600'
                      }`}
                    >
                      {row.lamaPinjamHari} hr
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap">
                      <StatusBadge status={row.statusTampil} compact />
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      {row.status === 'Dipinjam' ? (
                        <button
                          type="button"
                          onClick={() => onQuickReturn(row.noRm)}
                          className="cursor-pointer rounded-lg bg-[#1E8E49] px-2.5 py-1 text-xs font-bold text-white transition hover:bg-[#177239]"
                        >
                          Kembalikan
                        </button>
                      ) : (
                        <span className="text-xs text-slate-400">Selesai</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Analytics Row */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Bar Chart: Peminjaman per Unit */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs lg:col-span-7">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h3 className="flex items-center gap-2 text-sm font-bold text-[#0B2A5B]">
                <BarChart3 className="h-4 w-4 text-[#1D6FD6]" />
                Distribusi Peminjaman per Unit
              </h3>
              <p className="text-xs text-slate-500">
                Total {stats.totalTransaksi} transaksi pada {stats.totalUnit} unit terdaftar
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('laporan')}
              className="cursor-pointer text-xs font-bold text-[#1D6FD6] hover:underline"
            >
              Laporan lengkap →
            </button>
          </div>
          <div className="h-[240px] w-full">
            {unitChartData.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-slate-400">
                Belum ada data transaksi untuk grafik.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={unitChartData}
                  margin={{ top: 8, right: 12, left: -16, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: '#475569', fontSize: 11, fontWeight: 600 }}
                    axisLine={{ stroke: '#CBD5E1' }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: '#64748B', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: '#F1F5F9' }}
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid #E2E8F0',
                      boxShadow: '0 10px 25px rgba(11,42,91,0.1)',
                      fontSize: '12px',
                    }}
                    formatter={(val) => [`${val} transaksi`, 'Jumlah']}
                    labelFormatter={(_, payload) =>
                      payload?.[0]?.payload?.fullName ?? ''
                    }
                  />
                  <Bar dataKey="jumlah" radius={[8, 8, 0, 0]} maxBarSize={46}>
                    {unitChartData.map((_, i) => (
                      <Cell
                        key={`cell-${i}`}
                        fill={i === 0 ? '#0B2A5B' : i === 1 ? '#1D6FD6' : '#0F9688'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Donut Chart: Komposisi Status Berkas */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs lg:col-span-5">
          <h3 className="text-sm font-bold text-[#0B2A5B]">Komposisi Status Berkas</h3>
          <p className="text-xs text-slate-500">Proporsi kondisi berkas rekam medis saat ini</p>

          <div className="mt-3 flex flex-col items-center gap-3 2xl:flex-row 2xl:items-center 2xl:gap-5">
            <div className="relative h-[168px] w-[168px] shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={donutData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={74}
                    paddingAngle={3}
                    strokeWidth={0}
                  >
                    {donutData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      borderRadius: '10px',
                      border: '1px solid #E2E8F0',
                      fontSize: '12px',
                    }}
                    formatter={(val) => [`${val} berkas`, '']}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-extrabold text-[#0B2A5B] tabular-nums">
                  {stats.totalBerkas}
                </span>
                <span className="text-[10px] font-semibold text-slate-400">Total Berkas</span>
              </div>
            </div>

            <div className="w-full min-w-0 flex-1 space-y-2">
              {[
                { label: 'Tersedia di rak', count: stats.berkasTersedia, color: 'bg-[#1E8E49]' },
                { label: 'Dipinjam (≤3 hari)', count: dipinjamNormal, color: 'bg-[#F2C200]' },
                { label: 'Terlambat (>3 hari)', count: stats.totalTerlambat, color: 'bg-[#B81D24]' },
              ].map((item) => {
                const pct =
                  stats.totalBerkas > 0
                    ? Math.round((item.count / stats.totalBerkas) * 100)
                    : 0;
                return (
                  <div
                    key={item.label}
                    className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2 text-xs"
                  >
                    <span className="flex min-w-0 items-center gap-2 truncate font-medium text-slate-700">
                      <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${item.color}`} />
                      <span className="truncate">{item.label}</span>
                    </span>
                    <span className="shrink-0 font-bold text-[#0B2A5B] tabular-nums whitespace-nowrap">
                      {item.count} <span className="font-normal text-slate-400">({pct}%)</span>
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
