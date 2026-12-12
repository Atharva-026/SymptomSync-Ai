import React, { useState } from 'react';
import { Badge, Button, Table } from 'react-bootstrap';

const STATUS = { normal: 'success', high: 'danger', low: 'warning', abnormal: 'danger', unknown: 'secondary' };
const TYPE = {
  lab_report: 'Lab report',
  prescription: 'Prescription',
  imaging: 'Imaging report',
  discharge_summary: 'Discharge summary',
  other: 'Medical document'
};

const ReportSummaryCard = ({ report, onSave }) => {
  const [state, setState] = useState('idle'); // idle | saving | saved
  const [error, setError] = useState('');

  const save = async () => {
    setState('saving');
    setError('');
    try {
      await onSave();
      setState('saved');
    } catch (e) {
      setError(typeof e === 'string' ? e : 'Could not save the report.');
      setState('idle');
    }
  };

  return (
    <div className="as-card">
      <div className="as-section">
        <div className="d-flex justify-content-between align-items-start flex-wrap gap-2">
          <div>
            <div className="fw-bold">{report.title || TYPE[report.documentType]}</div>
            <div className="text-muted small">
              {TYPE[report.documentType]}
              {report.reportDate ? ` | ${report.reportDate}` : ''}
            </div>
          </div>
        </div>
      </div>

      {report.findings.length > 0 && (
        <div className="as-section">
          <div className="as-label">Results</div>
          <Table responsive size="sm" className="mb-0 align-middle">
            <thead>
              <tr>
                <th>Test</th>
                <th>Result</th>
                <th>Reference</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {report.findings.map((f, i) => (
                <tr key={i}>
                  <td>{f.name}</td>
                  <td>
                    {f.value} {f.unit}
                  </td>
                  <td className="text-muted">{f.referenceRange || '-'}</td>
                  <td>
                    <Badge bg={STATUS[f.status]} className="text-uppercase">
                      {f.status}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      )}

      {report.medications.length > 0 && (
        <div className="as-section">
          <div className="as-label">Medications</div>
          <Table responsive size="sm" className="mb-0">
            <thead>
              <tr>
                <th>Medicine</th>
                <th>Dose</th>
                <th>Frequency</th>
                <th>Duration</th>
              </tr>
            </thead>
            <tbody>
              {report.medications.map((m, i) => (
                <tr key={i}>
                  <td>{m.name}</td>
                  <td>{m.dosage || '-'}</td>
                  <td>{m.frequency || '-'}</td>
                  <td>{m.duration || '-'}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      )}

      {report.diagnoses.length > 0 && (
        <div className="as-section">
          <div className="as-label">Diagnoses mentioned</div>
          <ul className="as-list">{report.diagnoses.map((d, i) => <li key={i}>{d}</li>)}</ul>
        </div>
      )}

      {report.keyPoints.length > 0 && (
        <div className="as-section">
          <div className="as-label">Key points</div>
          <ul className="as-list">{report.keyPoints.map((k, i) => <li key={i}>{k}</li>)}</ul>
        </div>
      )}

      {report.followUp.length > 0 && (
        <div className="as-section">
          <div className="as-label">Suggested follow-up</div>
          <ul className="as-list">{report.followUp.map((k, i) => <li key={i}>{k}</li>)}</ul>
        </div>
      )}

      <div className="as-foot">
        <small className="text-muted">
          Extracted by AI from your PDF. Check it against the original report.
          {error && <span className="text-danger ms-2">{error}</span>}
        </small>
        {onSave && (
          <Button
            size="sm"
            variant={state === 'saved' ? 'success' : 'outline-primary'}
            disabled={state !== 'idle'}
            onClick={save}
          >
            {state === 'saved' ? 'Saved to your records' : state === 'saving' ? 'Saving' : 'Save to secure records'}
          </Button>
        )}
      </div>
    </div>
  );
};

export default ReportSummaryCard;