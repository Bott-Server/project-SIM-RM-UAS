import React, { useMemo, useState } from 'react';
import {
  Info,
  Pencil,
  RotateCcw,
  Save,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { BerkasRecord, JenisKelamin, StatusBerkas } from '../types';
import type { ActionResult } from '../store/useSimRmStore';
import { StatusBadge } from '../components/Badge';
import { ConfirmDialog } from '../components/Modal';
import { formatDateID } from '../utils/dateUtils';

interface DataBerkasPageProps {
  berkasList: BerkasRecord[];
  getNextNoRm: () => string;
  onAdd: (payload: Omit<BerkasRecord, 'createdAt'>) => ActionResult;
  onUpdate: (originalNoRm: string, payload: Omit<BerkasRecord, 'createdAt'>) => ActionResult;
  onDelete: (noRm: string) => ActionResult;
  onNotify: (type: 'success' | 'error' | 'warning' | 'info', title: string, desc?: string) => void;
}

const DEFAULT_FORM = {
  noRm: '',
  namaPasien: '',
  jenisKelamin: 'L' as JenisKelamin,
  tglLahir: '1990-01-01',
  lokasiRak: '',
  status: 'Tersedia' as StatusBerkas,
};

export const DataBerkasPage: React.FC<DataBerkasPageProps> = ({
  berkasList,
  getNextNoRm,
  onAdd,
  onUpdate,
  onDelete,
  onNotify,
}) => {
  const [form, setForm] = useState(DEFAULT_FORM);
  const [selectedNoRm, setSelectedNoRm] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'Semua' | StatusBerkas>('Semua');
  const [deleteTarget, setDeleteTarget] = useState<BerkasRecord | null>(null);

  const filteredBerkas = useMemo(() => {
    const q = search.trim().toLowerCase();
    return berkasList.filter((b) => {
      if (statusFilter !== 'Semua' && b.status !== statusFilter) return false;
      if (!q) return true;
      return (
        b.noRm.toLowerCase().includes(q) ||
        b.namaPasien.toLowerCase().includes(q) ||
        b.lokasiRak.toLowerCase().includes(q) ||
        b.status.toLowerCase().includes(q)
      );
    });
  }, [berkasList, search, statusFilter]);

  const handleSelectRow = (row: BerkasRecord) => {
    setSelectedNoRm(row.noRm);
    setForm({
      noRm: row.noRm,
      namaPasien: row.namaPasien,
      jenisKelamin: row.jenisKelamin,
      tglLahir: row.tglLahir,
      lokasiRak: row.lokasiRak,
      status: row.status,
    });
  };

  const handleReset = () => {
    setForm(DEFAULT_FORM);
    setSelectedNoRm(null);
  };

  const handleSave = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const res = onAdd(form);
    if (res.ok) {
      onNotify('success', 'Berhasil Disimpan', res.message);
      handleReset();
    } else {
      onNotify('error', 'Gagal Menyimpan', res.message);
    }
  };

  const handleEdit = () => {
    if (!selectedNoRm) {
      onNotify('warning', 'Pilih Berkas', 'Klik salah satu baris pada tabel untuk mengedit data.');
      return;
    }
    const res = onUpdate(selectedNoRm, form);
    if (res.ok) {
      onNotify('success', 'Data Diperbarui', res.message);
      handleReset();
    } else {
      onNotify('error', 'Gagal Mengubah', res.message);
    }
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    const res = onDelete(deleteTarget.noRm);
    if (res.ok) {
      onNotify('success', 'Berkas Dihapus', res.message);
      if (selectedNoRm === deleteTarget.noRm) handleReset();
    } else {
      onNotify('error', 'Tidak Dapat Menghapus', res.message);
    }
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-5">
      {/* Form Card (Blue Module Theme matching PDF Page 6) */}
      <form
        onSubmit={handleSave}
        className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs"
      >
        <div className="h-1.5 w-full bg-[#1D6FD6]" />
        <div className="p-5 sm:p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-[#0B2A5B]">
                {selectedNoRm ? `Edit Berkas (${selectedNoRm})` : 'Form Input Berkas Rekam Medis'}
              </h2>
              <p className="text-xs text-slate-500">
                {selectedNoRm
                  ? 'Ubah informasi lalu klik Edit untuk menyimpan pembaruan, atau Reset untuk tambah baru.'
                  : 'Lengkapi kolom data berkas pasien lalu klik Simpan.'}
              </p>
            </div>
            {!selectedNoRm && (
              <button
                type="button"
                onClick={() => setForm((f) => ({ ...f, noRm: getNextNoRm() }))}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#EEF4FD] px-3 py-1.5 text-xs font-bold text-[#1D6FD6] transition hover:bg-[#DCEAFE]"
              >
                <Sparkles className="h-3.5 w-3.5" />
                No. RM Otomatis ({getNextNoRm()})
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
                No. Rekam Medis
              </label>
              <input
                type="text"
                value={form.noRm}
                onChange={(e) => setForm((f) => ({ ...f, noRm: e.target.value }))}
                placeholder="Contoh: 000008"
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm text-[#0B2A5B] outline-none transition focus:border-[#1D6FD6] focus:ring-4 focus:ring-[#1D6FD6]/10"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">Nama Pasien</label>
              <input
                type="text"
                value={form.namaPasien}
                onChange={(e) => setForm((f) => ({ ...f, namaPasien: e.target.value }))}
                placeholder="Masukkan nama lengkap pasien"
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0F213B] outline-none transition focus:border-[#1D6FD6] focus:ring-4 focus:ring-[#1D6FD6]/10"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
                Jenis Kelamin
              </label>
              <select
                value={form.jenisKelamin}
                onChange={(e) =>
                  setForm((f) => ({ ...f, jenisKelamin: e.target.value as JenisKelamin }))
                }
                className="w-full cursor-pointer rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0F213B] outline-none transition focus:border-[#1D6FD6] focus:ring-4 focus:ring-[#1D6FD6]/10"
              >
                <option value="L">L — Laki-laki</option>
                <option value="P">P — Perempuan</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
                Tanggal Lahir
              </label>
              <input
                type="date"
                value={form.tglLahir}
                onChange={(e) => setForm((f) => ({ ...f, tglLahir: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0F213B] outline-none transition focus:border-[#1D6FD6] focus:ring-4 focus:ring-[#1D6FD6]/10"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">Lokasi Rak</label>
              <input
                type="text"
                value={form.lokasiRak}
                onChange={(e) => setForm((f) => ({ ...f, lokasiRak: e.target.value }))}
                placeholder="Contoh: A-08"
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm uppercase text-[#0F213B] outline-none transition focus:border-[#1D6FD6] focus:ring-4 focus:ring-[#1D6FD6]/10"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">Status</label>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm((f) => ({ ...f, status: e.target.value as StatusBerkas }))
                }
                className="w-full cursor-pointer rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0F213B] outline-none transition focus:border-[#1D6FD6] focus:ring-4 focus:ring-[#1D6FD6]/10"
              >
                <option value="Tersedia">Tersedia</option>
                <option value="Dipinjam">Dipinjam</option>
              </select>
            </div>
          </div>

          {/* Action Buttons matching PDF Page 6: Simpan / Edit / Hapus / Reset */}
          <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t border-slate-100 pt-5">
            <button
              type="submit"
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#1D6FD6] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#175CB3] active:scale-[0.98]"
            >
              <Save className="h-4 w-4" />
              <span>Simpan</span>
            </button>
            <button
              type="button"
              onClick={handleEdit}
              disabled={!selectedNoRm}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-bold text-[#0B2A5B] transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Pencil className="h-4 w-4" />
              <span>Edit</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (!selectedNoRm) {
                  onNotify(
                    'warning',
                    'Pilih Berkas',
                    'Klik salah satu baris pada tabel untuk menghapus berkas.'
                  );
                  return;
                }
                const found = berkasList.find((b) => b.noRm === selectedNoRm);
                if (found) setDeleteTarget(found);
              }}
              disabled={!selectedNoRm}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#B81D24] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#99161C] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Trash2 className="h-4 w-4" />
              <span>Hapus</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Reset</span>
            </button>

            <div className="ml-auto hidden items-center gap-1.5 rounded-lg bg-[#EEF4FD] px-3 py-1.5 text-[11px] font-medium text-[#1D6FD6] xl:flex">
              <Info className="h-3.5 w-3.5 shrink-0" />
              <span>Klik baris di tabel untuk memilih data yang akan diubah / dihapus</span>
            </div>
          </div>
        </div>
      </form>

      {/* Table Card */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-2.5">
            <h3 className="text-base font-bold text-[#0B2A5B]">Daftar berkas</h3>
            <span className="rounded-full bg-[#E7EEF8] px-2.5 py-0.5 text-xs font-bold text-[#0B2A5B] tabular-nums">
              {filteredBerkas.length} berkas
            </span>
            <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1">
              {(['Semua', 'Tersedia', 'Dipinjam'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setStatusFilter(tab)}
                  className={`cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                    statusFilter === tab
                      ? 'bg-white text-[#0B2A5B] shadow-xs'
                      : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari No RM, nama, rak..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pr-3 pl-9 text-sm outline-none transition focus:border-[#1D6FD6] focus:bg-white focus:ring-4 focus:ring-[#1D6FD6]/10"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="bg-[#0B2A5B] text-xs font-bold tracking-wide text-white">
                <th className="px-5 py-3">No RM</th>
                <th className="px-4 py-3">Nama Pasien</th>
                <th className="px-4 py-3">JK</th>
                <th className="px-4 py-3">Tgl Lahir</th>
                <th className="px-4 py-3">Rak</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredBerkas.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-sm text-slate-400">
                    Data berkas tidak ditemukan. Coba ubah kata kunci pencarian.
                  </td>
                </tr>
              ) : (
                filteredBerkas.map((row) => {
                  const active = selectedNoRm === row.noRm;
                  return (
                    <tr
                      key={row.noRm}
                      onClick={() => handleSelectRow(row)}
                      className={`cursor-pointer transition-colors ${
                        active
                          ? 'bg-[#DCEAFE] ring-1 ring-inset ring-[#1D6FD6]/40'
                          : 'hover:bg-[#F2F6FC]'
                      }`}
                    >
                      <td className="px-5 py-3 font-mono text-xs font-bold text-[#0B2A5B] tabular-nums">
                        {row.noRm}
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-800">{row.namaPasien}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex h-6 w-6 items-center justify-center rounded-md text-xs font-bold ${
                            row.jenisKelamin === 'L'
                              ? 'bg-sky-50 text-sky-700'
                              : 'bg-pink-50 text-pink-700'
                          }`}
                        >
                          {row.jenisKelamin}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600 tabular-nums">
                        {formatDateID(row.tglLahir)}
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-700">
                          {row.lokasiRak}
                        </span>
                      </td>
                      <td className="px-5 py-3">
                        <StatusBadge status={row.status} compact />
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Berkas Rekam Medis?"
        message={
          deleteTarget
            ? `Apakah Anda yakin ingin menghapus berkas ${deleteTarget.noRm} atas nama ${deleteTarget.namaPasien}? Tindakan ini tidak dapat dibatalkan.`
            : ''
        }
        confirmLabel="Ya, Hapus"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
