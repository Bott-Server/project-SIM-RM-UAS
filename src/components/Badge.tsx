import React from 'react';
import { AlertTriangle, CheckCircle2, Clock, RotateCcw } from 'lucide-react';
import type { KondisiBerkas } from '../types';

interface StatusBadgeProps {
  status: 'Tersedia' | 'Dipinjam' | 'Terlambat' | 'Dikembalikan';
  compact?: boolean;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, compact = false }) => {
  const padding = compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs';

  if (status === 'Tersedia') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full bg-[#E7F6EC] font-semibold text-[#166534] ring-1 ring-[#BBE5C9] ${padding}`}
      >
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
        Tersedia
      </span>
    );
  }
  if (status === 'Dikembalikan') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full bg-[#E7F6EC] font-semibold text-[#166534] ring-1 ring-[#BBE5C9] ${padding}`}
      >
        <RotateCcw className="h-3 w-3 shrink-0" />
        Dikembalikan
      </span>
    );
  }
  if (status === 'Terlambat') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full bg-[#FDECEC] font-semibold text-[#B81D24] ring-1 ring-[#F5B9BC] ${padding}`}
      >
        <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
        Terlambat
      </span>
    );
  }
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full bg-[#FEF5CC] font-semibold text-[#8A6200] ring-1 ring-[#F4DE7E] ${padding}`}
    >
      <Clock className="h-3.5 w-3.5 shrink-0" />
      Dipinjam
    </span>
  );
};

export const KondisiBadge: React.FC<{ kondisi: KondisiBerkas | null }> = ({ kondisi }) => {
  if (!kondisi) return <span className="text-slate-400">-</span>;
  if (kondisi === 'Baik') {
    return (
      <span className="inline-flex items-center rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
        Baik
      </span>
    );
  }
  if (kondisi === 'Rusak') {
    return (
      <span className="inline-flex items-center rounded-md bg-rose-50 px-2 py-0.5 text-xs font-semibold text-rose-700 ring-1 ring-rose-200">
        Rusak
      </span>
    );
  }
  if (kondisi === 'Kurang Lengkap') {
    return (
      <span className="inline-flex items-center rounded-md bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-800 ring-1 ring-amber-200">
        Kurang Lengkap
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-md bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-800 ring-1 ring-red-300">
      Hilang
    </span>
  );
};
