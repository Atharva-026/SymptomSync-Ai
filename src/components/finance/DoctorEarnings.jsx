import React, { useState, useEffect, useCallback } from 'react';
import { Card, Row, Col, Table, Badge, Button, Alert, Spinner, Form } from 'react-bootstrap';
import financeService from '../../services/financeService';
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

const DoctorEarnings = ({ onBack }) => {
  const [summary, setSummary] = useState(null);
  const [invoices, setInvoices] = useState([]);
  const [fee, setFee] = useState('');
  const [savedFee, setSavedFee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [viewTarget, setViewTarget] = useState(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const [sum, list, f] = await Promise.all([
        financeService.getSummary(),
        financeService.getInvoices(),
        financeService.getFee()
      ]);
      setSummary(sum);
      setInvoices(list);
      setSavedFee(f.fee);
      setFee(String(f.fee));
      setError('');
    } catch (e) {
      setError(e.response?.data?.message || 'Could not load your earnings.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const saveFee = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    setError('');
    try {
      const res = await financeService.setFee(Number(fee));
      setSavedFee(res.fee);
      setMessage('Fee updated. It applies to new appointments.');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update the fee.');
    } finally {
      setSaving(false);
    }
  };

  const maxNet = summary ? Math.max(...summary.months.map((m) => m.net), 1) : 1;

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div>
          <h2 className="h4 mb-1">Earnings and fees</h2>
          <div className="text-muted">Paid consultations, platform commission and your net earnings</div>
        </div>
        {onBack && (
          <Button variant="outline-secondary" onClick={onBack}>
            Back to dashboard
          </Button>
        )}
      </div>

      {error && <Alert variant="danger">{error}</Alert>}
      {message && <Alert variant="success">{message}</Alert>}

      {loading || !summary ? (
        <div className="text-center py-5">
          <Spinner animation="border" variant="primary" />
        </div>
      ) : (
        <>
          <Row className="g-3 mb-4">
            <Col md={3}>
              <Stat label="Net earnings" value={inr(summary.net)} sub={`${summary.paidCount} paid consultation(s)`} />
            </Col>
            <Col md={3}>
              <Stat label="Gross collected" value={inr(summary.gross)} />
            </Col>
            <Col md={3}>
              <Stat label="Platform commission" value={inr(summary.commission)} sub={`${summary.commissionPercent}% of each fee`} />
            </Col>
            <Col md={3}>
              <Stat label="Awaiting payment" value={inr(summary.pending)} sub={`${summary.pendingCount} invoice(s)`} />
            </Col>
          </Row>

          <Row className="g-3 mb-4">
            <Col lg={8}>
              <Card className="shadow-sm border-0 h-100">
                <Card.Body>
                  <div className="fw-semibold mb-3">Net earnings, last 6 months</div>
                  <div className="fin-chart">
                    {summary.months.map((m) => (
                      <div key={m.label} className="fin-bar-col">
                        <div className="fin-bar-value">{m.net ? inr(m.net) : ''}</div>
                        <div className="fin-bar-track">
                          <div
                            className={`fin-bar ${m.net ? '' : 'empty'}`}
                            style={{ height: `${m.net ? (m.net / maxNet) * 100 : 0}%` }}
                          />
                        </div>
                        <div className="fin-bar-label">{m.label}</div>
                      </div>
                    ))}
                  </div>
                </Card.Body>
              </Card>
            </Col>
            <Col lg={4}>
              <Card className="shadow-sm border-0 h-100">
                <Card.Body>
                  <div className="fw-semibold mb-2">Consultation fee</div>
                  <div className="text-muted small mb-3">
                    Current fee: {savedFee != null ? inr(savedFee) : '-'}. Patients are charged this amount when they book.
                  </div>
                  <Form onSubmit={saveFee}>
                    <Form.Group className="mb-3">
                      <Form.Label className="small">New fee (INR)</Form.Label>
                      <Form.Control
                        type="number"
                        min="1"
                        max="100000"
                        value={fee}
                        onChange={(e) => setFee(e.target.value)}
                        disabled={saving}
                      />
                    </Form.Group>
                    <Button type="submit" disabled={saving || !fee}>
                      {saving ? 'Saving' : 'Save fee'}
                    </Button>
                  </Form>
                </Card.Body>
              </Card>
            </Col>
          </Row>

          <Card className="shadow-sm border-0">
            <Card.Header className="bg-white fw-semibold">Invoices</Card.Header>
            <Card.Body className="p-0">
              {invoices.length === 0 ? (
                <div className="text-center text-muted py-5">No invoices yet.</div>
              ) : (
                <Table responsive hover className="mb-0 align-middle">
                  <thead>
                    <tr>
                      <th>Invoice</th>
                      <th>Date</th>
                      <th>Patient</th>
                      <th className="text-end">Fee</th>
                      <th className="text-end">Your share</th>
                      <th>Status</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {invoices.map((inv) => (
                      <tr key={inv._id}>
                        <td>{inv.invoiceNumber}</td>
                        <td>{shortDate(inv.createdAt)}</td>
                        <td>{inv.patient?.name}</td>
                        <td className="text-end">{inr(inv.total)}</td>
                        <td className="text-end">{inr(inv.doctorShare)}</td>
                        <td>
                          <Badge bg={STATUS_VARIANT[inv.status] || 'secondary'} className="text-uppercase">
                            {inv.status}
                          </Badge>
                        </td>
                        <td className="text-end">
                          <Button variant="outline-secondary" size="sm" onClick={() => setViewTarget(inv)}>
                            View
                          </Button>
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

      <InvoiceModal show={!!viewTarget} invoice={viewTarget} role="doctor" onHide={() => setViewTarget(null)} />
    </div>
  );
};

export default DoctorEarnings;