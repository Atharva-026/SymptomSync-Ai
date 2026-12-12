import React from 'react';
import { Modal, Button, Table, Badge } from 'react-bootstrap';
import { inr, shortDate, STATUS_VARIANT } from '../../utils/format';
import financeService from '../../services/financeService';
import './finance.css';

const InvoiceModal = ({ show, onHide, invoice, role, onPay }) => {
  if (!invoice) return null;
  const isDoctor = role === 'doctor';

  const download = async () => {
    try {
      const blob = await financeService.downloadInvoicePdf(invoice._id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${invoice.invoiceNumber}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (e) {
      alert('Could not download the invoice.');
    }
  };

  return (
    <Modal show={show} onHide={onHide} size="lg" centered scrollable>
      <Modal.Header closeButton className="no-print">
        <Modal.Title className="h5">Invoice</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <div className="invoice-print-area p-2">
          <div className="d-flex justify-content-between align-items-start mb-4">
            <div>
              <h4 className="mb-0">SymptomSync AI</h4>
              <div className="invoice-meta">Telehealth consultation invoice</div>
            </div>
            <div className="text-end">
              <div className="fw-bold">{invoice.invoiceNumber}</div>
              <div className="invoice-meta">Issued {shortDate(invoice.createdAt)}</div>
              <Badge bg={STATUS_VARIANT[invoice.status] || 'secondary'} className="mt-1 text-uppercase">
                {invoice.status}
              </Badge>
            </div>
          </div>

          <div className="row mb-4">
            <div className="col-6">
              <div className="invoice-meta">Billed to</div>
              <div className="fw-semibold">{invoice.patient?.name}</div>
              <div className="invoice-meta">{invoice.patient?.email}</div>
            </div>
            <div className="col-6">
              <div className="invoice-meta">Doctor</div>
              <div className="fw-semibold">{invoice.doctor?.name}</div>
              <div className="invoice-meta">{invoice.doctor?.specialty}</div>
            </div>
          </div>

          <div className="invoice-meta mb-2">
            Appointment: {invoice.appointment?.date} at {invoice.appointment?.time}
          </div>

          <Table bordered size="sm">
            <thead>
              <tr>
                <th>Description</th>
                <th className="text-end">Amount</th>
              </tr>
            </thead>
            <tbody>
              {invoice.items?.map((it, i) => (
                <tr key={i}>
                  <td>{it.description}</td>
                  <td className="text-end">{inr(it.amount)}</td>
                </tr>
              ))}
              <tr>
                <td className="fw-bold">Total</td>
                <td className="text-end fw-bold">{inr(invoice.total)}</td>
              </tr>
            </tbody>
          </Table>

          {isDoctor && (
            <div className="invoice-meta">
              Platform commission ({invoice.commissionPercent}%): {inr(invoice.platformShare)}. Your share:{' '}
              {inr(invoice.doctorShare)}.
            </div>
          )}

          {invoice.status === 'paid' && (
            <div className="invoice-meta mt-3">
              Paid on {shortDate(invoice.paidAt)} by {invoice.paymentMethod?.toUpperCase()}. Reference{' '}
              {invoice.paymentReference}
              {invoice.paymentMethod === 'razorpay' ? ' (Razorpay test mode).' : ' (demo payment).'}
            </div>
          )}
          {invoice.status === 'refunded' && (
            <div className="invoice-meta mt-3">Refunded on {shortDate(invoice.refundedAt)}.</div>
          )}
        </div>
      </Modal.Body>
      <Modal.Footer className="no-print">
        {onPay && invoice.status === 'pending' && (
          <Button variant="primary" onClick={() => onPay(invoice)}>
            Pay now
          </Button>
        )}
        <Button variant="outline-primary" onClick={download}>
          Download PDF
        </Button>
        <Button variant="outline-secondary" onClick={() => window.print()}>
          Print
        </Button>
        <Button variant="secondary" onClick={onHide}>
          Close
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default InvoiceModal;