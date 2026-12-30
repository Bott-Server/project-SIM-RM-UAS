import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { EnrichedPeminjaman } from '../types';
import { formatDateID, formatDateLongID, getTodayISO } from './dateUtils';
import { PROJECT_INFO } from '../data/seedData';
import { getBrandLogoPngDataUrl } from '../components/BrandLogo';

interface ExportReportOptions {
  title: string;
  subtitle?: string;
  rows: EnrichedPeminjaman[];
  petugasName: string;
  periodeLabel?: string;
  unitLabel?: string;
  statusLabel?: string;
  filename?: string;
}

export async function exportReportToPdf(options: ExportReportOptions): Promise<void> {
  const {
    title,
    subtitle = 'Laporan Peminjaman dan Pengembalian Berkas Rekam Medis',
    rows,
    petugasName,
    periodeLabel,
    unitLabel = 'Semua Unit',
    statusLabel = 'Semua Status',
    filename = `Laporan-SIM-RM-${getTodayISO()}.pdf`,
  } = options;

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  // Top decorative navy bar
  doc.setFillColor(11, 42, 91);
  doc.rect(0, 0, pageWidth, 5, 'F');
  doc.setFillColor(242, 194, 0);
  doc.rect(0, 5, pageWidth, 1.5, 'F');

  // Emblem Logo
  const logoPng = await getBrandLogoPngDataUrl(220);
  if (logoPng) {
    doc.addImage(logoPng, 'PNG', 14, 11, 22, 22);
  }

  // Letterhead
  doc.setTextColor(11, 42, 91);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12.5);
  doc.text(PROJECT_INFO.institution.toUpperCase(), 41, 17);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(51, 65, 85);
  doc.text(`${PROJECT_INFO.program} • Unit Rekam Medis`, 41, 22.5);
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text(`${PROJECT_INFO.appName} — ${PROJECT_INFO.appSubtitle}`, 41, 27.5);
  doc.text('Jl. Gadung No. 1, Jagir, Wonokromo, Surabaya, Jawa Timur', 41, 32);

  // Double divider
  doc.setDrawColor(11, 42, 91);
  doc.setLineWidth(0.8);
  doc.line(14, 37, pageWidth - 14, 37);
  doc.setLineWidth(0.25);
  doc.line(14, 38.4, pageWidth - 14, 38.4);

  // Document Title
  doc.setTextColor(11, 42, 91);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12.5);
  doc.text(title.toUpperCase(), pageWidth / 2, 46, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text(subtitle, pageWidth / 2, 51, { align: 'center' });

  // Meta filter box
  const total = rows.length;
  const belumKembali = rows.filter((r) => r.status === 'Dipinjam').length;
  const terlambat = rows.filter((r) => r.isTerlambat).length;
  const sudahKembali = rows.filter((r) => r.status === 'Dikembalikan').length;

  doc.setFillColor(243, 246, 250);
  doc.setDrawColor(214, 224, 237);
  doc.roundedRect(14, 56, pageWidth - 28, 22, 2, 2, 'FD');

  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.setFont('helvetica', 'normal');
  doc.text(`Periode   : ${periodeLabel || 'Semua Periode'}`, 18, 62.5);
  doc.text(`Unit      : ${unitLabel}`, 18, 68);
  doc.text(`Status    : ${statusLabel}`, 18, 73.5);

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(11, 42, 91);
  doc.text(`Total Transaksi : ${total}`, pageWidth - 82, 62.5);
  doc.setTextColor(184, 29, 36);
  doc.text(`Belum Kembali  : ${belumKembali} (${terlambat} terlambat)`, pageWidth - 82, 68);
  doc.setTextColor(30, 142, 73);
  doc.text(`Sudah Kembali  : ${sudahKembali}`, pageWidth - 82, 73.5);

  // Table Data
  const tableBody = rows.map((row, idx) => [
    String(idx + 1),
    row.noRm,
    row.namaPasien,
    row.namaUnit,
    formatDateID(row.tglPinjam),
    row.tglKembali ? formatDateID(row.tglKembali) : '-',
    row.kondisiKembali || '-',
    `${row.lamaPinjamHari} hr`,
    row.statusTampil,
  ]);

  autoTable(doc, {
    startY: 83,
    head: [['No', 'No RM', 'Nama Pasien', 'Unit Peminjam', 'Tgl Pinjam', 'Tgl Kembali', 'Kondisi', 'Durasi', 'Status']],
    body:
      tableBody.length > 0
        ? tableBody
        : [['-', '-', 'Tidak ada data transaksi pada filter yang dipilih', '-', '-', '-', '-', '-', '-']],
    theme: 'grid',
    styles: {
      font: 'helvetica',
      fontSize: 8.5,
      cellPadding: 3,
      textColor: [15, 33, 59],
      lineColor: [226, 232, 240],
      lineWidth: 0.2,
      valign: 'middle',
    },
    headStyles: {
      fillColor: [11, 42, 91],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8.5,
      halign: 'left',
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    columnStyles: {
      0: { cellWidth: 9, halign: 'center' },
      1: { cellWidth: 18, fontStyle: 'bold' },
      4: { cellWidth: 21, halign: 'center' },
      5: { cellWidth: 21, halign: 'center' },
      6: { cellWidth: 19, halign: 'center' },
      7: { cellWidth: 14, halign: 'center' },
      8: { cellWidth: 24, halign: 'center', fontStyle: 'bold' },
    },
    didParseCell(hookData) {
      if (hookData.section === 'body' && hookData.column.index === 8) {
        const val = String(hookData.cell.raw || '');
        if (val === 'Terlambat') {
          hookData.cell.styles.textColor = [184, 29, 36];
          hookData.cell.styles.fillColor = [253, 236, 236];
        } else if (val === 'Dipinjam') {
          hookData.cell.styles.textColor = [154, 107, 0];
          hookData.cell.styles.fillColor = [254, 245, 204];
        } else if (val === 'Dikembalikan') {
          hookData.cell.styles.textColor = [22, 101, 52];
          hookData.cell.styles.fillColor = [231, 246, 236];
        }
      }
    },
    margin: { left: 14, right: 14 },
  });

  // Signature block
  const finalY = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 110;
  let sigY = finalY + 14;
  if (sigY + 36 > pageHeight - 16) {
    doc.addPage();
    sigY = 24;
  }

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(30, 41, 59);
  doc.text(`Surabaya, ${formatDateLongID(getTodayISO())}`, pageWidth - 76, sigY);
  doc.text('Petugas Rekam Medis,', pageWidth - 76, sigY + 5.5);

  doc.setFont('helvetica', 'bold');
  doc.text(petugasName || PROJECT_INFO.authorName, pageWidth - 76, sigY + 26);
  doc.setDrawColor(11, 42, 91);
  doc.setLineWidth(0.3);
  doc.line(pageWidth - 76, sigY + 27.5, pageWidth - 18, sigY + 27.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text(`${PROJECT_INFO.program}`, pageWidth - 76, sigY + 32);

  // Page footer
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.2);
    doc.line(14, pageHeight - 12, pageWidth - 14, pageHeight - 12);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text(
      `SIM-RM · ${PROJECT_INFO.institution} · Database: ${PROJECT_INFO.databaseName}`,
      14,
      pageHeight - 7.5
    );
    doc.text(`Halaman ${i} dari ${pageCount}`, pageWidth - 14, pageHeight - 7.5, { align: 'right' });
  }

  doc.save(filename);
}

export function exportReportToCsv(rows: EnrichedPeminjaman[], filename = `Laporan-SIM-RM-${getTodayISO()}.csv`): void {
  const headers = [
    'ID Transaksi',
    'No RM',
    'Nama Pasien',
    'Kode Unit',
    'Unit Peminjam',
    'Tanggal Pinjam',
    'Tanggal Kembali',
    'Kondisi Kembali',
    'Durasi (Hari)',
    'Petugas',
    'Status',
    'Catatan',
  ];

  const escapeCsv = (val: string | number | null | undefined) => {
    const str = val === null || val === undefined ? '' : String(val);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const lines = [
    headers.map(escapeCsv).join(','),
    ...rows.map((r) =>
      [
        r.id,
        `'${r.noRm}`,
        r.namaPasien,
        r.kodeUnit,
        r.namaUnit,
        formatDateID(r.tglPinjam),
        r.tglKembali ? formatDateID(r.tglKembali) : '-',
        r.kondisiKembali || '-',
        r.lamaPinjamHari,
        r.petugas,
        r.statusTampil,
        r.catatan || '',
      ]
        .map(escapeCsv)
        .join(',')
    ),
  ];

  const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
