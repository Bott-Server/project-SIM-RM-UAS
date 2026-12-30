import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  Clock,
  Database,
  Download,
  GraduationCap,
  Lightbulb,
  RotateCcw,
  Upload,
} from 'lucide-react';
import { PROJECT_INFO } from '../data/seedData';
import { BrandLogo } from '../components/BrandLogo';
import { ConfirmDialog } from '../components/Modal';
import type { ActionResult } from '../store/useSimRmStore';

interface PanduanPageProps {
  dbCounts: {
    berkas: number;
    unit: number;
    peminjaman: number;
  };
  onExportBackup: () => void;
  onImportBackup: (jsonText: string) => ActionResult;
  onResetDemo: () => void;
  onNotify: (type: 'success' | 'error' | 'warning' | 'info', title: string, desc?: string) => void;
}

const TROUBLESHOOT_LIST = [
  {
    issue: 'Tidak dapat login',
    solution: 'Periksa kembali username dan password sesuai akun yang terdaftar.',
  },
  {
    issue: 'Data tidak muncul',
    solution: 'Pastikan data sudah tersimpan, lalu bersihkan filter atau cari ulang di kotak Cari.',
  },
  {
    issue: 'Database tidak terhubung',
    solution:
      'Pada versi desktop periksa layanan MySQL (simrm). Pada versi web data tersimpan otomatis di penyimpanan lokal browser.',
  },
  {
    issue: 'Data tidak dapat disimpan',
    solution: 'Periksa kelengkapan kolom wajib dan pastikan No. RM atau Kode Unit belum duplikat.',
  },
  {
    issue: 'Berkas tidak dapat dipinjam',
    solution:
      'Periksa status berkas di menu Data Berkas. Berkas berstatus Dipinjam harus dikembalikan terlebih dahulu.',
  },
];

const TIPS_LIST = [
  'Masukkan data pasien dengan benar',
  'Periksa status berkas sebelum meminjam',
  'Catat setiap transaksi lewat menu yang sesuai',
  'Kembalikan berkas setelah selesai dipakai',
  'Cek riwayat transaksi secara berkala',
];

export const PanduanPage: React.FC<PanduanPageProps> = ({
  dbCounts,
  onExportBackup,
  onImportBackup,
  onResetDemo,
  onNotify,
}) => {
  const [tab, setTab] = useState<'status' | 'tips' | 'tentang'>('status');
  const [confirmReset, setConfirmReset] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result ?? '');
      const res = onImportBackup(text);
      if (res.ok) {
        onNotify('success', 'Restore Berhasil', res.message);
      } else {
        onNotify('error', 'Restore Gagal', res.message);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-5">
      {/* Tab Switcher */}
      <div className="inline-flex flex-wrap items-center gap-1.5 rounded-2xl border border-slate-200/80 bg-white p-1.5 shadow-xs">
        {[
          { id: 'status', label: 'Status Berkas & Peringatan', icon: ClipboardList },
          { id: 'tips', label: 'Tips & Solusi Kendala', icon: Lightbulb },
          { id: 'tentang', label: 'Tentang & Database simrm', icon: Database },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id as typeof tab)}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition sm:text-sm ${
                active
                  ? 'bg-[#0B2A5B] text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-[#0B2A5B]'
              }`}
            >
              <Icon className={`h-4 w-4 ${active ? 'text-[#F2C200]' : ''}`} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Status Berkas & Peringatan (PDF Page 12) */}
      {tab === 'status' && (
        <div className="space-y-5 animate-fade-up">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#1E8E49] text-white shadow-md shadow-[#1E8E49]/25">
                <CheckCircle2 className="h-7 w-7" />
              </div>
              <h3 className="mt-5 text-2xl font-extrabold text-[#1E8E49]">Tersedia</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Berkas berada di penyimpanan rak dan dapat dipinjam oleh unit pelayanan.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#E5B300] text-white shadow-md shadow-[#E5B300]/25">
                <Clock className="h-7 w-7" />
              </div>
              <h3 className="mt-5 text-2xl font-extrabold text-[#0B2A5B]">Dipinjam</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Berkas sedang digunakan oleh unit peminjam (belum melewati batas 3 hari).
              </p>
            </div>

            <div className="rounded-2xl border border-rose-200 bg-[#FDF2F2] p-6 shadow-xs">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#B81D24] text-white shadow-md shadow-[#B81D24]/25">
                <AlertTriangle className="h-7 w-7" />
              </div>
              <h3 className="mt-5 text-2xl font-extrabold text-[#B81D24]">Terlambat</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-700">
                Belum kembali lebih dari 3 hari sejak tanggal pinjam.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 rounded-2xl bg-[#0B2A5B] px-6 py-5 text-white shadow-md">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-[#F2C200]">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <p className="text-sm leading-relaxed text-sky-50">
              Peringatan keterlambatan ditampilkan dengan <strong>warna merah</strong> di Dashboard,
              Peminjaman Aktif, Pengembalian, Riwayat, Laporan, serta lonceng notifikasi di atas —
              agar petugas mudah menindaklanjuti unit yang masih meminjam berkas.
            </p>
          </div>
        </div>
      )}

      {/* Tab 2: Tips & Solusi Kendala (PDF Page 13) */}
      {tab === 'tips' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 animate-fade-up">
          <div className="space-y-3 lg:col-span-7">
            <div className="grid grid-cols-12 px-4 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
              <div className="col-span-5">Kendala</div>
              <div className="col-span-7">Solusi</div>
            </div>
            {TROUBLESHOOT_LIST.map((item) => (
              <div
                key={item.issue}
                className="grid grid-cols-1 gap-2 rounded-2xl border border-slate-200/80 bg-white px-5 py-4 shadow-xs sm:grid-cols-12 sm:items-center sm:gap-4"
              >
                <div className="text-sm font-bold text-[#B81D24] sm:col-span-5">{item.issue}</div>
                <div className="text-sm text-slate-700 sm:col-span-7">{item.solution}</div>
              </div>
            ))}
          </div>

          <div className="rounded-3xl bg-[#0B2A5B] p-7 text-white shadow-lg lg:col-span-5">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F2C200] text-[#0B2A5B]">
                <Lightbulb className="h-5 w-5" />
              </div>
              <h3 className="text-xl font-extrabold text-[#F2C200]">Tips penggunaan</h3>
            </div>
            <ul className="mt-6 space-y-4">
              {TIPS_LIST.map((tip) => (
                <li key={tip} className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#F2C200] text-[#0B2A5B]">
                    <CheckCircle2 className="h-4 w-4" />
                  </span>
                  <span className="text-sm leading-relaxed text-sky-50">{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Tab 3: Tentang Proyek & Database simrm (PDF Pages 1–3) + Backup/Reset */}
      {tab === 'tentang' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 animate-fade-up">
          {/* Identity Card */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs lg:col-span-7">
            <div className="flex items-center gap-4 border-b border-slate-100 pb-5">
              <BrandLogo size={72} badge={false} />
              <div>
                <p className="text-xs font-bold tracking-wider text-[#1D6FD6] uppercase">
                  {PROJECT_INFO.program}
                </p>
                <h3 className="text-xl font-extrabold text-[#0B2A5B]">
                  {PROJECT_INFO.institution}
                </h3>
                <p className="text-xs text-slate-500">
                  {PROJECT_INFO.appName} — {PROJECT_INFO.appSubtitle}
                </p>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div className="rounded-xl bg-slate-50 p-3.5">
                <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                  Disusun Oleh
                </p>
                <p className="mt-1 text-sm font-bold text-[#0B2A5B]">
                  {PROJECT_INFO.authorName}
                </p>
                <p className="text-xs text-slate-500">NIM: {PROJECT_INFO.authorNim}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3.5">
                <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                  Dosen Pengampu
                </p>
                <p className="mt-1 text-sm font-bold text-[#0B2A5B]">{PROJECT_INFO.lecturer}</p>
                <p className="text-xs text-slate-500">{PROJECT_INFO.course}</p>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <p className="mb-2 flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                  <GraduationCap className="h-3.5 w-3.5" />
                  Versi Desktop Asli (UAS)
                </p>
                <div className="flex flex-wrap gap-2">
                  {PROJECT_INFO.originalStack.map((s) => (
                    <span
                      key={s}
                      className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-[#0B2A5B]"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <p className="mb-2 text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                  Implementasi Web Saat Ini
                </p>
                <div className="flex flex-wrap gap-2">
                  {PROJECT_INFO.webStack.map((s) => (
                    <span
                      key={s}
                      className="rounded-full bg-[#E7EEF8] px-3 py-1 text-xs font-semibold text-[#0B2A5B]"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Database simrm & Backup/Reset Card */}
          <div className="flex flex-col justify-between rounded-2xl bg-[#0B2A5B] p-6 text-white shadow-lg lg:col-span-5">
            <div>
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F2C200] text-[#0B2A5B]">
                  <Database className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-2xl font-extrabold">{PROJECT_INFO.databaseName}</h3>
                  <p className="text-xs font-semibold text-[#F2C200]">
                    Skema Database MySQL &amp; LocalStorage
                  </p>
                </div>
              </div>
              <p className="mt-4 text-xs leading-relaxed text-sky-100/85">
                Menyimpan data berkas rekam medis, unit pelayanan, peminjaman, pengembalian, dan
                riwayat transaksi. File SQL skema MySQL tersedia di folder proyek{' '}
                <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[#F2C200]">
                  database/simrm.sql
                </code>
                .
              </p>

              <div className="mt-5 grid grid-cols-3 gap-2.5 text-center">
                <div className="rounded-xl bg-white/10 p-3">
                  <p className="text-xl font-extrabold text-[#F2C200] tabular-nums">
                    {dbCounts.berkas}
                  </p>
                  <p className="text-[10px] text-sky-100">Berkas</p>
                </div>
                <div className="rounded-xl bg-white/10 p-3">
                  <p className="text-xl font-extrabold text-[#F2C200] tabular-nums">
                    {dbCounts.unit}
                  </p>
                  <p className="text-[10px] text-sky-100">Unit</p>
                </div>
                <div className="rounded-xl bg-white/10 p-3">
                  <p className="text-xl font-extrabold text-[#F2C200] tabular-nums">
                    {dbCounts.peminjaman}
                  </p>
                  <p className="text-[10px] text-sky-100">Transaksi</p>
                </div>
              </div>
            </div>

            <div className="mt-6 space-y-2.5 border-t border-white/10 pt-5">
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    onExportBackup();
                    onNotify('success', 'Backup Diunduh', 'File JSON backup database berhasil disimpan.');
                  }}
                  className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-white/15 px-3 py-2.5 text-xs font-bold text-white transition hover:bg-white/25"
                >
                  <Download className="h-3.5 w-3.5" />
                  Backup JSON
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-white/15 px-3 py-2.5 text-xs font-bold text-white transition hover:bg-white/25"
                >
                  <Upload className="h-3.5 w-3.5" />
                  Restore JSON
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/json,.json"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </div>

              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#B81D24] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#99161C]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Data Demo (Sesuai PDF)
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={confirmReset}
        title="Reset Data Demo?"
        message="Seluruh perubahan akan dikembalikan ke data awal sesuai contoh PDF (7 berkas, 11 unit, dan 5 riwayat transaksi)."
        confirmLabel="Ya, Reset Data"
        variant="warning"
        onConfirm={() => {
          onResetDemo();
          setConfirmReset(false);
          onNotify('success', 'Data Demo Dipulihkan', 'Seluruh data kembali ke kondisi awal PDF.');
        }}
        onCancel={() => setConfirmReset(false)}
      />
    </div>
  );
};
