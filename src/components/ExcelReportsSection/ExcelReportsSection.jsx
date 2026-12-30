import React, { useState } from 'react';
import { PatientRecord } from '../../models/PatientRecord';
import './ExcelReportsSection.css';

/**
 * ============================================================================
 * ExcelReportsSection Component
 * ============================================================================
 * Clean, minimal Google Forms-style Excel export screen for Medical Staff.
 */
export function ExcelReportsSection({
  records,
  onExportAll,
  onExportSingle,
  onLoadSampleRecord
}) {
  const [selectedId, setSelectedId] = useState(records[0]?.id || '');

  const activePatient =
    records.find((r) => r.id === selectedId) || records[0] || null;
  const activeRecord = activePatient ? new PatientRecord(activePatient) : null;

  return (
    <section className="reports-section" aria-labelledby="reports-heading">
      <div className="reports-header">
        <h2 id="reports-heading" className="reports-title">
          Excel Export
        </h2>
      </div>

      <div className="reports-modes-grid">
        <div className="report-card">
          <h3>All Patient Records</h3>
          <p>
            Exports <strong>Form Responses 1</strong> (timestamped table with filters)
            and <strong>Form Summary</strong> (live count formulas).
          </p>
          <button
            type="button"
            className="btn-primary"
            onClick={onExportAll}
            disabled={records.length === 0}
          >
            Export All ({records.length})
          </button>
        </div>

        <div className="report-card">
          <h3>Individual Patient Form</h3>
          <p>
            Exports a printable <strong>Individual Form View</strong> with checkboxes
            and <strong>Form Responses 1</strong>.
          </p>

          {records.length > 0 ? (
            <div className="report-single-row">
              <select
                aria-label="Select patient to export"
                className="report-patient-select"
                value={activeRecord ? activeRecord.id : ''}
                onChange={(e) => setSelectedId(e.target.value)}
              >
                {records.map((rec) => (
                  <option key={rec.id} value={rec.id}>
                    {rec.fullLegalName || 'Unnamed'} ({rec.id})
                  </option>
                ))}
              </select>

              <button
                type="button"
                className="btn-secondary"
                onClick={() => activeRecord && onExportSingle(activeRecord)}
              >
                Export Patient
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="btn-secondary"
              onClick={onLoadSampleRecord}
            >
              Add Sample Record
            </button>
          )}
        </div>
      </div>

      {records.length > 0 && (
        <div className="report-preview-box">
          <div className="report-preview-head">
            <h4>Sheet Preview (Form Responses 1)</h4>
          </div>
          <div className="report-preview-table-wrap">
            <table className="report-preview-table">
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Record ID</th>
                  <th>Full Legal Name *</th>
                  <th>Age</th>
                  <th>Sex / Gender *</th>
                  <th>Consent *</th>
                  <th>Visit Type</th>
                </tr>
              </thead>
              <tbody>
                {records.slice(0, 6).map((item) => {
                  const rec = new PatientRecord(item);
                  return (
                    <tr key={rec.id}>
                      <td>{rec.createdAt}</td>
                      <td>{rec.id}</td>
                      <td><strong>{rec.fullLegalName}</strong></td>
                      <td>{rec.age || '—'}</td>
                      <td>{rec.sexGender || '—'}</td>
                      <td>{rec.consentToTreat ? 'Yes' : 'No'}</td>
                      <td>{rec.visitType}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
