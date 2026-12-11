import React, { useState } from 'react';
import { Modal, Button, Alert, Form, Spinner } from 'react-bootstrap';
import financeService from '../../services/financeService';
import { inr } from '../../utils/format';

const METHODS = [
  { id: 'upi', label: 'UPI', hint: 'Pay with any UPI app' },
  { id: 'card', label: 'Debit or credit card', hint: 'Visa, Mastercard, RuPay' },
  { id: 'netbanking', label: 'Net banking', hint: 'All major banks' }
];

const PayInvoiceModal = ({ show, onHide, invoice, onPaid }) => {
  const [method, setMethod] = useState('upi');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (!invoice) return null;

  const pay = async () => {
    setBusy(true);
    setError('');
    try {
      const updated = await financeService.payInvoice(invoice._id, method);
      onPaid?.(updated);
      onHide();
    } catch (e) {
      setError(e.response?.data?.message || 'Payment failed. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal show={show} onHide={busy ? undefined : onHide} centered>
      <Modal.Header closeButton={!busy}>
        <Modal.Title className="h5">Pay invoice {invoice.invoiceNumber}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Alert variant="secondary" className="small">
          Demo payment. No real money is charged.
        </Alert>
        {error && <Alert variant="danger">{error}</Alert>}

        <div className="d-flex justify-content-between mb-3">
          <span>Amount due</span>
          <strong>{inr(invoice.total)}</strong>
        </div>

        {METHODS.map((m) => (
          <Form.Check
            key={m.id}
            type="radio"
            id={`pay-${m.id}`}
            name="pay-method"
            className="mb-2"
            checked={method === m.id}
            onChange={() => setMethod(m.id)}
            disabled={busy}
            label={
              <span>
                <strong>{m.label}</strong>
                <span className="text-muted ms-2 small">{m.hint}</span>
              </span>
            }
          />
        ))}
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onHide} disabled={busy}>
          Pay later
        </Button>
        <Button variant="primary" onClick={pay} disabled={busy}>
          {busy ? (
            <>
              <Spinner animation="border" size="sm" className="me-2" />
              Processing
            </>
          ) : (
            `Pay ${inr(invoice.total)}`
          )}
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default PayInvoiceModal;