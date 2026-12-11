import React, { useState, useEffect, useCallback } from 'react';
import { Card, Row, Col, Table, Badge, Button, Alert, Spinner } from 'react-bootstrap';
import financeService from '../../services/financeService';
import PayInvoiceModal from './PayInvoiceModal';
import InvoiceModal from './InvoiceModal';
import { inr, shortDate, STATUS_VARIANT } from '../../utils/format';
import './finance.css';

const Stat = ({ label, value, sub }) => (
  <div className="fin-stat">
    <div className="fin-stat-label">{label}</div>
    <div className="fin-stat-value">{value}</div>
    {sub && <div className="fin-stat-sub">{sub}</div>}
  </div>
);

const PatientBilling = ({ onBack }) => {
  const [invoices, setInvoices] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [payTarget, setPayTarget] = useState(null);
  const [viewTarget, setViewTarget] = useState(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const [list, sum] = await Promise.all([financeService.getInvoices(), financeService.getSummary()]);
      setInvoices(list);
      setSummary(sum);
      setError('');
    } catch (e) {
      setError(e.response?.data?.message || 'Could not load your billing details.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div>
          <h2 className="h4 mb-1">Billing and invoices</h2>
          <div className="text-muted">Your consultation invoices and payments</div>
        </div>
        {onBack && (
          <Button variant="outline-secondary" onClick={onBack}>
            Back to dashboard
          </Button>
        )}
      </div>

      {error && <Alert variant="danger">{error}</Alert>}

      {loading ? (
        <div className="text-center py-5">
          <Spinner animation="border" variant="primary" />
        </div>
      ) : (
        <>
          {summary && (
            <Row className="g-3 mb-4">
              <Col md={4}>
                <Stat label="Outstanding" value={inr(summary.outstanding)} sub={`${summary.outstandingCount} invoice(s)`} />
              </Col>
              <Col md={4}>
                <Stat label="Paid" value={inr(summary.paid)} sub={`${summary.paidCount} invoice(s)`} />
              </Col>
              <Col md={4}>
                <Stat label="Refunded" value={inr(summary.refunded)} sub={`${summary.refundedCount} invoice(s)`} />
              </Col>
            </Row>
          )}

          <Card className="shadow-sm border-0">
            <Card.Body className="p-0">
              {invoices.length === 0 ? (
                <div className="text-center text-muted py-5">
                  No invoices yet. One is created when you book a consultation.
                </div>
              ) : (
                <Table responsive hover className="mb-0 align-middle">
                  <thead>
                    <tr>
                      <th>Invoice</th>
                      <th>Date</th>
                      <th>Doctor</th>
                      <th className="text-end">Amount</th>
                      <th>Status</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {invoices.map((inv) => (
                      <tr key={inv._id}>
                        <td>{inv.invoiceNumber}</td>
                        <td>{shortDate(inv.createdAt)}</td>
                        <td>{inv.doctor?.name}</td>
                        <td className="text-end">{inr(inv.total)}</td>
                        <td>
                          <Badge bg={STATUS_VARIANT[inv.status] || 'secondary'} className="text-uppercase">
                            {inv.status}
                          </Badge>
                        </td>
                        <td className="text-end">
                          <Button variant="outline-secondary" size="sm" className="me-2" onClick={() => setViewTarget(inv)}>
                            View
                          </Button>
                          {inv.status === 'pending' && (
                            <Button size="sm" onClick={() => setPayTarget(inv)}>
                              Pay
                            </Button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              )}
            </Card.Body>
          </Card>
        </>
      )}

      <PayInvoiceModal
        show={!!payTarget}
        invoice={payTarget}
        onHide={() => setPayTarget(null)}
        onPaid={() => {
          setPayTarget(null);
          setViewTarget(null);
          load();
        }}
      />
      <InvoiceModal
        show={!!viewTarget}
        invoice={viewTarget}
        role="patient"
        onHide={() => setViewTarget(null)}
        onPay={(inv) => {
          setViewTarget(null);
          setPayTarget(inv);
        }}
      />
    </div>
  );
};

export default PatientBilling;