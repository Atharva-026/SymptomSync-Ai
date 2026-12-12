const PDFDocument = require('pdfkit');

const money = (n) => `INR ${Number(n || 0).toFixed(2)}`;
const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '-';

// invoice must have patient, doctor and appointment populated
exports.buildInvoicePdf = (invoice) =>
  new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: 50 });
    const chunks = [];
    doc.on('data', (c) => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    let y = 50;
    const put = (text, { size = 10, color = '#101828', bold = false, gap = 4 } = {}) => {
      const value = String(text ?? '');
      doc.font(bold ? 'Helvetica-Bold' : 'Helvetica').fontSize(size).fillColor(color);
      const h = doc.heightOfString(value, { width: 495 });
      doc.text(value, 50, y, { width: 495 });
      y += h + gap;
    };
    const rule = () => {
      doc.moveTo(50, y).lineTo(545, y).strokeColor('#d0d5dd').lineWidth(0.5).stroke();
      y += 10;
    };

    put('SymptomSync AI', { size: 22, color: '#0d6efd', bold: true, gap: 2 });
    put('Telehealth consultation invoice', { color: '#667085', gap: 16 });
    put(`Invoice ${invoice.invoiceNumber}`, { size: 12, bold: true });
    put(`Issued: ${fmtDate(invoice.createdAt)}`);
    put(`Status: ${String(invoice.status).toUpperCase()}`, { gap: 16 });

    put('Billed to', { color: '#667085' });
    put(invoice.patient?.name || '-', { bold: true, gap: 0 });
    put(invoice.patient?.email || '', { gap: 12 });
    put('Doctor', { color: '#667085' });
    put(invoice.doctor?.name || '-', { bold: true, gap: 0 });
    put(invoice.doctor?.specialty || '', { gap: 12 });
    put(`Appointment: ${invoice.appointment?.date || '-'} at ${invoice.appointment?.time || '-'}`, { gap: 14 });

    rule();
    doc.font('Helvetica-Bold').fontSize(10).fillColor('#475467');
    doc.text('Description', 50, y).text('Amount', 430, y, { width: 115, align: 'right' });
    y += 20;

    doc.font('Helvetica').fillColor('#101828');
    (invoice.items || []).forEach((it) => {
      doc.text(it.description, 50, y, { width: 370 }).text(money(it.amount), 430, y, { width: 115, align: 'right' });
      y += 22;
    });
    rule();

    doc.font('Helvetica-Bold').fontSize(12).fillColor('#101828');
    doc.text('Total', 50, y).text(money(invoice.total), 430, y, { width: 115, align: 'right' });
    y += 34;

    if (invoice.status === 'paid') {
      put(`Paid on ${fmtDate(invoice.paidAt)} by ${String(invoice.paymentMethod || '').toUpperCase()}`);
      put(
        `Reference: ${invoice.paymentReference || '-'}${
          invoice.paymentMethod === 'razorpay' ? ' (Razorpay test mode)' : ' (demo payment)'
        }`,
        { gap: 12 }
      );
    } else if (invoice.status === 'refunded') {
      put(`Refunded on ${fmtDate(invoice.refundedAt)}`, { gap: 12 });
    }

    put('Amounts are in Indian rupees. Tax is not itemised. This is a computer-generated invoice.', {
      size: 8,
      color: '#98a2b3'
    });

    doc.end();
  });