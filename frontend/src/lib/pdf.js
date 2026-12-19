import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export function exportStructuredPdf({ title, subtitle, meta = [], columns = [], rows = [], footerNote = '' }) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();

  // Header band
  doc.setFillColor(18, 61, 43);
  doc.rect(0, 0, pageWidth, 84, 'F');

  doc.setTextColor(183, 227, 106);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('AGRIMIND  |  PRECISION AGRICULTURE INTELLIGENCE', 40, 30);

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(20);
  doc.text(title, 40, 56);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(212, 230, 220);
  doc.text(subtitle || `Generated on ${new Date().toLocaleString()}`, 40, 73);

  let y = 108;
  if (meta.length > 0) {
    doc.setFontSize(10);
    doc.setTextColor(27, 36, 32);
    meta.forEach(([label, value]) => {
      doc.setFont('helvetica', 'bold');
      doc.text(`${label}:`, 40, y);
      doc.setFont('helvetica', 'normal');
      doc.text(String(value ?? '-'), 170, y);
      y += 18;
    });
    y += 10;
  }

  if (columns.length > 0 && rows.length > 0) {
    autoTable(doc, {
      startY: y,
      head: [columns],
      body: rows.map((r) => r.map((c) => String(c ?? '-'))),
      styles: { fontSize: 9, cellPadding: 6, textColor: [27, 36, 32] },
      headStyles: { fillColor: [22, 163, 106], textColor: 255, fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [245, 248, 243] },
      margin: { left: 40, right: 40 },
    });
    y = (doc.lastAutoTable?.finalY || y) + 24;
  }

  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  const note =
    footerNote ||
    'Disclaimer: AI screening outputs and indicative market prices are advisory aids. Always confirm critical crop disease or chemical interventions with your local KVK or certified agronomist.';
  const lines = doc.splitTextToSize(note, pageWidth - 80);
  doc.text(lines, 40, Math.min(y, 770));

  doc.save(`${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${new Date().toISOString().slice(0, 10)}.pdf`);
}
