import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Building2,
  Pencil,
  RotateCcw,
  Save,
  Search,
  Trash2,
} from 'lucide-react';
import type { EnrichedPeminjaman, UnitRecord } from '../types';
import type { ActionResult } from '../store/useSimRmStore';
import { ConfirmDialog } from '../components/Modal';

interface DataUnitPageProps {
  unitList: UnitRecord[];
  transactions: EnrichedPeminjaman[];
  onAdd: (payload: { kodeUnit: string; namaUnit: string }) => ActionResult;
  onUpdate: (originalKode: string, payload: { kodeUnit: string; namaUnit: string }) => ActionResult;
  onDelete: (kodeUnit: string) => ActionResult;
  onNotify: (type: 'success' | 'error' | 'warning' | 'info', title: string, desc?: string) => void;
}

export const DataUnitPage: React.FC<DataUnitPageProps> = ({
  unitList,
  transactions,
  onAdd,
  onUpdate,
  onDelete,
  onNotify,
}) => {
  const [kodeUnit, setKodeUnit] = useState('');
  const [namaUnit, setNamaUnit] = useState('');
  const [selectedKode, setSelectedKode] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<UnitRecord | null>(null);

  const unitStatsMap = useMemo(() => {
    const map = new Map<string, { active: number; total: number }>();
    for (const trx of transactions) {
      const prev = map.get(trx.kodeUnit) ?? { active: 0, total: 0 };
      map.set(trx.kodeUnit, {
        active: prev.active + (trx.status === 'Dipinjam' ? 1 : 0),
        total: prev.total + 1,
      });
    }
    return map;
  }, [transactions]);

  const filteredUnits = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return unitList;
    return unitList.filter(
      (u) => u.kodeUnit.toLowerCase().includes(q) || u.namaUnit.toLowerCase().includes(q)
    );
  }, [search, unitList]);

  const handleSelectRow = (row: UnitRecord) => {
    setSelectedKode(row.kodeUnit);
    setKodeUnit(row.kodeUnit);
    setNamaUnit(row.namaUnit);
  };

  const handleReset = () => {
    setSelectedKode(null);
    setKodeUnit('');
    setNamaUnit('');
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const res = onAdd({ kodeUnit, namaUnit });
    if (res.ok) {
      onNotify('success', 'Unit Ditambahkan', res.message);
      handleReset();
    } else {
      onNotify('error', 'Gagal Menyimpan', res.message);
    }
  };

  const handleEdit = () => {
    if (!selectedKode) {
      onNotify('warning', 'Pilih Unit', 'Klik salah satu baris unit di tabel untuk mengedit.');
      return;
    }
    const res = onUpdate(selectedKode, { kodeUnit, namaUnit });
    if (res.ok) {
      onNotify('success', 'Unit Diperbarui', res.message);
      handleReset();
    } else {
      onNotify('error', 'Gagal Mengubah', res.message);
    }
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    const res = onDelete(deleteTarget.kodeUnit);
    if (res.ok) {
      onNotify('success', 'Unit Dihapus', res.message);
      if (selectedKode === deleteTarget.kodeUnit) handleReset();
    } else {
      onNotify('error', 'Tidak Dapat Menghapus', res.message);
    }
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-5">
      {/* Form Card (Teal Module Theme matching PDF Page 7) */}
      <form
        onSubmit={handleSave}
        className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs"
      >
        <div className="h-1.5 w-full bg-[#0F9688]" />
        <div className="p-5 sm:p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-[#0B2A5B]">
                {selectedKode ? `Edit Unit (${selectedKode})` : 'Form Input Unit Peminjam'}
              </h2>
              <p className="text-xs text-slate-500">
                Unit yang tersimpan akan tampil otomatis sebagai pilihan tujuan di menu Peminjaman.
              </p>
            </div>
            <div className="inline-flex items-center gap-2 rounded-xl bg-teal-50 px-3 py-1.5 text-xs font-bold text-[#0F9688] ring-1 ring-teal-200/70">
              <span>Data Unit</span>
              <ArrowRight className="h-3.5 w-3.5" />
              <span className="text-[#0B2A5B]">Pilihan Unit tujuan</span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
            <div className="md:col-span-4">
              <label className="mb-1.5 block text-xs font-bold text-slate-700">Kode Unit</label>
              <input
                type="text"
                value={kodeUnit}
                onChange={(e) => setKodeUnit(e.target.value.toUpperCase())}
                placeholder="Contoh: POLI001"
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm uppercase text-[#0B2A5B] outline-none transition focus:border-[#0F9688] focus:ring-4 focus:ring-[#0F9688]/10"
              />
            </div>

            <div className="md:col-span-8">
              <label className="mb-1.5 block text-xs font-bold text-slate-700">Nama Unit</label>
              <input
                type="text"
                value={namaUnit}
                onChange={(e) => setNamaUnit(e.target.value)}
                placeholder="Contoh: Poli Anak / Instalasi Rehabilitasi Medik"
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0F213B] outline-none transition focus:border-[#0F9688] focus:ring-4 focus:ring-[#0F9688]/10"
              />
            </div>
          </div>

          {/* Action Buttons matching PDF Page 7 */}
          <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t border-slate-100 pt-5">
            <button
              type="submit"
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#0F9688] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#0B786C] active:scale-[0.98]"
            >
              <Save className="h-4 w-4" />
              <span>Simpan</span>
            </button>
            <button
              type="button"
              onClick={handleEdit}
              disabled={!selectedKode}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-bold text-[#0B2A5B] transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Pencil className="h-4 w-4" />
              <span>Edit</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (!selectedKode) return;
                const found = unitList.find((u) => u.kodeUnit === selectedKode);
                if (found) setDeleteTarget(found);
              }}
              disabled={!selectedKode}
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
          </div>
        </div>
      </form>

      {/* Table Card */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2.5">
            <h3 className="text-base font-bold text-[#0B2A5B]">Daftar unit</h3>
            <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-bold text-[#0F9688] ring-1 ring-teal-200/70 tabular-nums">
              {filteredUnits.length} unit
            </span>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari kode atau nama unit..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pr-3 pl-9 text-sm outline-none transition focus:border-[#0F9688] focus:bg-white focus:ring-4 focus:ring-[#0F9688]/10"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] border-collapse text-left text-sm">
            <thead>
              <tr className="bg-[#0B2A5B] text-xs font-bold tracking-wide text-white">
                <th className="px-5 py-3">Kode</th>
                <th className="px-4 py-3">Nama Unit</th>
                <th className="px-4 py-3 text-center">Dipinjam Aktif</th>
                <th className="px-5 py-3 text-right">Total Riwayat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredUnits.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-5 py-10 text-center text-sm text-slate-400">
                    Unit tidak ditemukan.
                  </td>
                </tr>
              ) : (
                filteredUnits.map((row) => {
                  const active = selectedKode === row.kodeUnit;
                  const s = unitStatsMap.get(row.kodeUnit) ?? { active: 0, total: 0 };
                  return (
                    <tr
                      key={row.kodeUnit}
                      onClick={() => handleSelectRow(row)}
                      className={`cursor-pointer transition-colors ${
                        active
                          ? 'bg-teal-50 ring-1 ring-inset ring-[#0F9688]/40'
                          : 'hover:bg-[#F2F6FC]'
                      }`}
                    >
                      <td className="px-5 py-3 font-mono text-xs font-bold text-[#0B2A5B]">
                        {row.kodeUnit}
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center gap-2 font-semibold text-slate-800">
                          <Building2 className="h-4 w-4 text-[#0F9688]" />
                          {row.namaUnit}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center tabular-nums">
                        {s.active > 0 ? (
                          <span className="rounded-full bg-[#FEF5CC] px-2.5 py-0.5 text-xs font-bold text-[#8A6200]">
                            {s.active} aktif
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400">0</span>
                        )}
                      </td>
                      <td className="px-5 py-3 text-right text-xs font-semibold text-slate-600 tabular-nums">
                        {s.total} transaksi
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
        title="Hapus Data Unit?"
        message={
          deleteTarget
            ? `Apakah Anda yakin ingin menghapus unit "${deleteTarget.namaUnit}" (${deleteTarget.kodeUnit})?`
            : ''
        }
        confirmLabel="Ya, Hapus"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
