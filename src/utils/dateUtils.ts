export const OVERDUE_THRESHOLD_DAYS = 3;

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatDateID(isoDate: string | null | undefined): string {
  if (!isoDate) return '-';
  const parts = isoDate.split('T')[0].split('-');
  if (parts.length !== 3) return isoDate;
  const [y, m, d] = parts;
  return `${d}/${m}/${y}`;
}

export function formatDateLongID(isoDate: string | null | undefined): string {
  if (!isoDate) return '-';
  const months = [
    'Januari',
    'Februari',
    'Maret',
    'April',
    'Mei',
    'Juni',
    'Juli',
    'Agustus',
    'September',
    'Oktober',
    'November',
    'Desember',
  ];
  const parts = isoDate.split('T')[0].split('-');
  if (parts.length !== 3) return isoDate;
  const y = Number(parts[0]);
  const m = Number(parts[1]) - 1;
  const d = Number(parts[2]);
  if (isNaN(y) || isNaN(m) || isNaN(d) || !months[m]) return isoDate;
  return `${d} ${months[m]} ${y}`;
}

export function parseLocalDate(isoDate: string): Date {
  const [y, m, d] = isoDate.split('T')[0].split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 0, 0, 0, 0);
}

/**
 * Menghitung selisih hari kalender antara tanggal pinjam dan tanggal akhir (default: hari ini).
 */
export function diffDays(startISO: string, endISO?: string | null): number {
  const start = parseLocalDate(startISO);
  const end = endISO ? parseLocalDate(endISO) : parseLocalDate(getTodayISO());
  const msPerDay = 1000 * 60 * 60 * 24;
  return Math.max(0, Math.round((end.getTime() - start.getTime()) / msPerDay));
}

export function isOverdue(tglPinjam: string, status: string, tglKembali: string | null): boolean {
  if (status === 'Dikembalikan' || tglKembali) return false;
  return diffDays(tglPinjam) > OVERDUE_THRESHOLD_DAYS;
}

export function formatDateTimeNowID(): string {
  const now = new Date();
  const dateStr = formatDateLongID(getTodayISO());
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${dateStr}, ${hh}:${mm} WIB`;
}

export function formatNoRm(value: string): string {
  const trimmed = value.trim();
  if (/^\d+$/.test(trimmed) && trimmed.length < 6) {
    return trimmed.padStart(6, '0');
  }
  return trimmed.toUpperCase();
}
