import React, { useState, useRef, useEffect } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Bell,
  BookOpen,
  Building2,
  Database,
  FileOutput,
  FolderOpen,
  History,
  Home,
  LogOut,
  Menu,
  RotateCcw,
  X,
  ArrowRight,
} from 'lucide-react';
import type { EnrichedPeminjaman, PageId, UserAccount } from '../types';
import { BrandLogo } from './BrandLogo';
import { PROJECT_INFO } from '../data/seedData';
import { formatDateID } from '../utils/dateUtils';

interface LayoutProps {
  currentPage: PageId;
  onNavigate: (page: PageId) => void;
  user: UserAccount;
  onLogout: () => void;
  activeLoansCount: number;
  overdueLoans: EnrichedPeminjaman[];
  onQuickReturn: (noRm: string) => void;
  children: React.ReactNode;
}

interface PageMeta {
  title: string;
  subtitle: string;
  icon: React.FC<{ className?: string }>;
  badgeBg: string;
}

export const PAGE_META: Record<PageId, PageMeta> = {
  dashboard: {
    title: 'Dashboard',
    subtitle: 'Ringkasan keberadaan berkas rekam medis',
    icon: Home,
    badgeBg: 'bg-[#1D8FE1]',
  },
  berkas: {
    title: 'Data Berkas Rekam Medis',
    subtitle: 'Kelola data berkas rekam medis pasien',
    icon: FolderOpen,
    badgeBg: 'bg-[#1D6FD6]',
  },
  unit: {
    title: 'Data Unit',
    subtitle: 'Unit pelayanan yang meminjam berkas',
    icon: Building2,
    badgeBg: 'bg-[#0F9688]',
  },
  peminjaman: {
    title: 'Peminjaman Berkas Rekam Medis',
    subtitle: 'Catat berkas yang dipakai unit pelayanan',
    icon: FileOutput,
    badgeBg: 'bg-[#EAB308]',
  },
  pengembalian: {
    title: 'Pengembalian Berkas Rekam Medis',
    subtitle: 'Catat berkas yang kembali ke rak',
    icon: RotateCcw,
    badgeBg: 'bg-[#1E8E49]',
  },
  riwayat: {
    title: 'Riwayat Peminjaman',
    subtitle: 'Seluruh aktivitas peminjaman dan pengembalian',
    icon: History,
    badgeBg: 'bg-[#6D44D8]',
  },
  laporan: {
    title: 'Laporan',
    subtitle: 'Rekap peminjaman berdasarkan periode, unit, dan status',
    icon: BarChart3,
    badgeBg: 'bg-[#0F4C9C]',
  },
  panduan: {
    title: 'Panduan & Informasi Sistem',
    subtitle: 'Status berkas, solusi kendala, database simrm & backup',
    icon: BookOpen,
    badgeBg: 'bg-[#0B2A5B]',
  },
};

const NAV_GROUPS: Array<{
  label: string;
  items: Array<{ id: PageId; label: string; icon: React.FC<{ className?: string }> }>;
}> = [
  {
    label: 'Utama',
    items: [{ id: 'dashboard', label: 'Dashboard', icon: Home }],
  },
  {
    label: 'Data master',
    items: [
      { id: 'berkas', label: 'Data Berkas', icon: FolderOpen },
      { id: 'unit', label: 'Data Unit', icon: Building2 },
    ],
  },
  {
    label: 'Transaksi',
    items: [
      { id: 'peminjaman', label: 'Peminjaman', icon: FileOutput },
      { id: 'pengembalian', label: 'Pengembalian', icon: RotateCcw },
    ],
  },
  {
    label: 'Pelaporan',
    items: [
      { id: 'riwayat', label: 'Riwayat', icon: History },
      { id: 'laporan', label: 'Laporan', icon: BarChart3 },
    ],
  },
  {
    label: 'Referensi',
    items: [{ id: 'panduan', label: 'Panduan & Info', icon: BookOpen }],
  },
];

export const Layout: React.FC<LayoutProps> = ({
  currentPage,
  onNavigate,
  user,
  onLogout,
  activeLoansCount,
  overdueLoans,
  onQuickReturn,
  children,
}) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  const meta = PAGE_META[currentPage];
  const HeaderIcon = meta.icon;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNav = (id: PageId) => {
    onNavigate(id);
    setSidebarOpen(false);
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#0B2A5B] text-white">
      {/* Brand Header */}
      <div className="flex items-center gap-3 border-b border-white/10 px-4 py-4">
        <BrandLogo size={46} className="ring-2 ring-white/25" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <span className="text-lg font-extrabold tracking-tight text-white">
              {PROJECT_INFO.appName}
            </span>
          </div>
          <p className="text-[10.5px] leading-snug font-medium text-sky-100/85">
            Rumah Sakit STIKES
            <br />
            Hang Tuah Surabaya
          </p>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg p-1.5 text-white/70 hover:bg-white/10 hover:text-white lg:hidden"
          aria-label="Tutup menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="sidebar-scroll flex-1 overflow-y-auto px-3 py-4">
        <div className="space-y-4">
          {NAV_GROUPS.map((group) => (
            <div key={group.label}>
              <p className="mb-1.5 px-3 text-[11px] font-semibold tracking-wider text-sky-200/60">
                {group.label}
              </p>
              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = currentPage === item.id;
                  const isReturn = item.id === 'pengembalian';
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNav(item.id)}
                      className={`group flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm transition-all ${
                        active
                          ? 'bg-[#F2C200] font-bold text-[#0B2A5B] shadow-md shadow-black/20'
                          : 'font-medium text-sky-50/85 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <Icon
                          className={`h-[18px] w-[18px] shrink-0 transition-transform ${
                            active ? 'text-[#0B2A5B]' : 'text-sky-200/80 group-hover:text-white'
                          }`}
                        />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {isReturn && activeLoansCount > 0 && (
                        <span
                          className={`inline-flex min-w-[22px] items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] font-bold tabular-nums ${
                            active
                              ? 'bg-[#0B2A5B] text-[#F2C200]'
                              : overdueLoans.length > 0
                                ? 'bg-[#B81D24] text-white'
                                : 'bg-white/15 text-sky-100'
                          }`}
                        >
                          {activeLoansCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </nav>

      {/* Bottom DB Info + Crimson Logout Button (matching PDF) */}
      <div className="border-t border-white/10 p-3">
        <div className="mb-2.5 flex items-center justify-between rounded-lg bg-[#081F44] px-3 py-2 text-[11px]">
          <span className="flex items-center gap-1.5 font-medium text-sky-200/85">
            <Database className="h-3.5 w-3.5 text-[#F2C200]" />
            <span>db: {PROJECT_INFO.databaseName}</span>
          </span>
          <span className="inline-flex items-center gap-1 font-semibold text-emerald-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Aktif
          </span>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#B81D24] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#99161C] active:scale-[0.99]"
        >
          <LogOut className="h-4 w-4" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F3F6FA]">
      {/* Desktop Sidebar */}
      <aside className="no-print sticky top-0 hidden h-screen w-[236px] shrink-0 shadow-xl shadow-[#0B2A5B]/15 lg:block xl:w-[252px]">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="no-print fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#061731]/60 backdrop-blur-[1px] animate-fade-in"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 h-full w-[264px] max-w-[82vw] shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="no-print sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur">
          <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="rounded-xl border border-slate-200 p-2 text-[#0B2A5B] transition hover:bg-slate-50 lg:hidden"
                aria-label="Buka menu navigasi"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white shadow-sm ${meta.badgeBg}`}
              >
                <HeaderIcon
                  className={`h-5 w-5 ${currentPage === 'peminjaman' ? 'text-[#0B2A5B]' : 'text-white'}`}
                />
              </div>
              <div className="min-w-0">
                <h1 className="truncate text-base font-extrabold tracking-tight text-[#0B2A5B] sm:text-lg">
                  {meta.title}
                </h1>
                <p className="truncate text-xs text-slate-500">{meta.subtitle}</p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              {/* Overdue Alert Bell */}
              <div ref={notifRef} className="relative">
                <button
                  type="button"
                  onClick={() => setNotifOpen((v) => !v)}
                  className={`relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border transition ${
                    overdueLoans.length > 0
                      ? 'border-rose-200 bg-[#FDF2F2] text-[#B81D24] hover:bg-rose-100'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                  title="Peringatan keterlambatan berkas"
                  aria-label="Peringatan keterlambatan"
                >
                  <Bell className="h-4 w-4" />
                  {overdueLoans.length > 0 && (
                    <span className="absolute -top-1 -right-1 flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-[#B81D24] px-1 text-[10px] font-bold text-white ring-2 ring-white tabular-nums">
                      {overdueLoans.length}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 max-w-[90vw] overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-slate-200 animate-scale-in">
                    <div className="flex items-center justify-between border-b border-slate-100 bg-[#0B2A5B] px-4 py-3 text-white">
                      <span className="flex items-center gap-2 text-xs font-bold">
                        <AlertTriangle className="h-4 w-4 text-[#F2C200]" />
                        Peringatan Keterlambatan (&gt;3 Hari)
                      </span>
                      <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-bold tabular-nums">
                        {overdueLoans.length} berkas
                      </span>
                    </div>
                    {overdueLoans.length === 0 ? (
                      <div className="px-4 py-6 text-center text-xs text-slate-500">
                        Tidak ada berkas yang terlambat dikembalikan.
                      </div>
                    ) : (
                      <div className="max-h-72 divide-y divide-slate-100 overflow-y-auto">
                        {overdueLoans.map((loan) => (
                          <button
                            key={loan.id}
                            type="button"
                            onClick={() => {
                              setNotifOpen(false);
                              onQuickReturn(loan.noRm);
                            }}
                            className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-[#FDF2F2]"
                          >
                            <div className="min-w-0">
                              <p className="truncate text-xs font-bold text-[#0B2A5B]">
                                {loan.noRm} · {loan.namaPasien}
                              </p>
                              <p className="mt-0.5 truncate text-[11px] text-slate-500">
                                {loan.namaUnit} · Pinjam {formatDateID(loan.tglPinjam)}
                              </p>
                              <p className="mt-0.5 text-[11px] font-semibold text-[#B81D24]">
                                Terlambat ({loan.lamaPinjamHari} hari belum kembali)
                              </p>
                            </div>
                            <ArrowRight className="h-4 w-4 shrink-0 text-[#B81D24]" />
                          </button>
                        ))}
                      </div>
                    )}
                    <div className="border-t border-slate-100 bg-slate-50 px-4 py-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          setNotifOpen(false);
                          handleNav('pengembalian');
                        }}
                        className="w-full cursor-pointer text-center text-xs font-bold text-[#0B2A5B] hover:underline"
                      >
                        Buka menu Pengembalian →
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Officer Chip (matching "Petugas: Nauval" in PDF top-right) */}
              <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/80 py-1.5 pr-3 pl-1.5">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0B2A5B] text-xs font-extrabold text-[#F2C200]">
                  {user.displayName.charAt(0).toUpperCase()}
                </div>
                <div className="hidden text-left leading-tight sm:block">
                  <p className="text-[10px] font-medium text-slate-500">Petugas</p>
                  <p className="text-xs font-bold text-[#0B2A5B]">{user.displayName}</p>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-5 sm:px-6 sm:py-6">
          <div key={currentPage} className="animate-fade-up">
            {children}
          </div>
        </main>

        {/* Subtle Footer */}
        <footer className="no-print border-t border-slate-200/70 bg-white/60 px-4 py-3 sm:px-6">
          <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-1 text-[11px] text-slate-500 sm:flex-row">
            <p>
              <span className="font-bold text-[#0B2A5B]">{PROJECT_INFO.appName}</span> ·{' '}
              {PROJECT_INFO.institution} ({PROJECT_INFO.program})
            </p>
            <p>
              Disusun oleh {PROJECT_INFO.authorName} ({PROJECT_INFO.authorNim}) · Mata Kuliah{' '}
              {PROJECT_INFO.course}
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
};
