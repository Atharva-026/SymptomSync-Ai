import React, { useState, useEffect } from 'react';
import { Modal, Button, Alert, Form, Spinner } from 'react-bootstrap';
import financeService from '../../services/financeService';
import { useAuth } from '../../context/AuthContext';
import { loadRazorpay } from '../../utils/razorpay';
import { inr } from '../../utils/format';

const SIM_METHODS = [
  { id: 'upi', label: 'UPI', hint: 'Pay with any UPI app' },
  { id: 'card', label: 'Debit or credit card', hint: 'Visa, Mastercard, RuPay' },
  { id: 'netbanking', label: 'Net banking', hint: 'All major banks' }
];

const PayInvoiceModal = ({ show, onHide, invoice, onPaid }) => {
  const { user } = useAuth();
  const [online, setOnline] = useState(null); // null while checking
  const [method, setMethod] = useState('upi');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!show) return undefined;
    let cancelled = false;
    setError('');
    financeService
      .getPaymentConfig()
      .then((c) => !cancelled && setOnline(!!c.razorpay))
      .catch(() => !cancelled && setOnline(false));
    return () => {
      cancelled = true;
    };
  }, [show]);

  if (!invoice) return null;

  const finish = (updated) => {
    onPaid?.(updated);
    onHide();
  };

  const paySimulated = async () => {
    setBusy(true);
    setError('');
    try {
      finish(await financeService.payInvoice(invoice._id, method));
    } catch (e) {
      setError(e.response?.data?.message || 'Payment failed. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const payOnline = async () => {
    setBusy(true);
    setError('');
    try {
      const loaded = await loadRazorpay();
      if (!loaded) throw new Error('Could not load the payment window. Check your connection.');

      const order = await financeService.startRazorpay(invoice._id);

      const checkout = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        order_id: order.orderId,
        name: 'SymptomSync AI',
        description: `Consultation invoice ${order.invoiceNumber}`,
        prefill: { name: user?.name, email: user?.email },
        theme: { color: '#0d6efd' },
        modal: { ondismiss: () => setBusy(false) },
        handler: async (resp) => {
          try {
            const updated = await financeService.confirmRazorpay(invoice._id, {
              razorpay_order_id: resp.razorpay_order_id,
              razorpay_payment_id: resp.razorpay_payment_id,
              razorpay_signature: resp.razorpay_signature
            });
            finish(updated);
          } catch (e) {
            setError(
              e.response?.data?.message ||
                'We could not confirm the payment. If money was deducted, contact support with your invoice number.'
            );
          } finally {
            setBusy(false);
          }
        }
      });
      checkout.on('payment.failed', (r) => {
        setError(r.error?.description || 'Payment failed. Please try again.');
        setBusy(false);
      });
      checkout.open();
    } catch (e) {
      setError(e.response?.data?.message || e.message || 'Could not start the payment.');
      setBusy(false);
    }
  };

  return (
    <Modal show={show} onHide={busy ? undefined : onHide} centered enforceFocus={false}>
      <Modal.Header closeButton={!busy}>
        <Modal.Title className="h5">Pay invoice {invoice.invoiceNumber}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {error && <Alert variant="danger">{error}</Alert>}

        <div className="d-flex justify-content-between mb-3">
          <span>Amount due</span>
          <strong>{inr(invoice.total)}</strong>
        </div>

        {online === null && (
          <div className="text-center py-3">
            <Spinner animation="border" size="sm" />
          </div>
        )}

        {online === true && (
          <Alert variant="secondary" className="small mb-0">
            Razorpay test mode: no real money is charged. In the checkout window use UPI id{' '}
            <strong>success@razorpay</strong>, or test card <strong>4111 1111 1111 1111</strong> with any future
            expiry and any CVV.
          </Alert>
        )}

        {online === false && (
          <>
            <Alert variant="secondary" className="small">
              Demo payment. No real money is charged.
            </Alert>
            {SIM_METHODS.map((m) => (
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
          </>
        )}
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onHide} disabled={busy}>
          Pay later
        </Button>
        <Button
          variant="primary"
          onClick={online ? payOnline : paySimulated}
          disabled={busy || online === null}
        >
          {busy ? (
            <>
              <Spinner animation="border" size="sm" className="me-2" />
              Processing
            </>
          ) : online ? (
            'Pay with Razorpay'
          ) : (
            `Pay ${inr(invoice.total)}`
          )}
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default PayInvoiceModal;