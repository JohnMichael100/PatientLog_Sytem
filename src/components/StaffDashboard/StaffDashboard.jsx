import React from 'react';
import { PatientRecord } from '../../models/PatientRecord';
import './StaffDashboard.css';

/**
 * ============================================================================
 * StaffDashboard Component (Medical Staff Overview)
 * ============================================================================
 * Clean, minimal clinic summary without visual clutter or triage tools.
 */
export function StaffDashboard({
  records,
  onNavigateStaffSection,
  onInspectPatient,
  onEditRecord,
  onExportSingle,
  onExportAll,
  onStartWalkIn,
  onLoadSampleRecord
}) {
  const normalized = records.map((r) => new PatientRecord(r));
  const totalCount = normalized.length;
  const allergyCount = normalized.filter((r) => r.hasAllergyAlert()).length;
  const consentCount = normalized.filter((r) => r.consentToTreat).length;
  const recentRecords = normalized.slice(0, 6);

  return (
    <section className="staff-dash" aria-labelledby="staff-dash-title">
      <div className="staff-head-row">
        <div>
          <h2 id="staff-dash-title" className="staff-title">
            Medical Staff Overview
          </h2>
        </div>
        <div className="staff-head-actions">
          <button
            type="button"
            className="btn-secondary"
            onClick={onStartWalkIn}
          >
            New Intake
          </button>
          <button
            type="button"
            className="btn-primary"
            onClick={onExportAll}
            disabled={totalCount === 0}
          >
            Export All (.xlsx)
          </button>
        </div>
      </div>

      {/* 3 Compact Stat Boxes */}
      <div className="staff-stats-grid">
        <div className="staff-stat-box">
          <span className="staff-stat-label">Total Records</span>
          <strong className="staff-stat-value">{totalCount}</strong>
        </div>

        <div className="staff-stat-box">
          <span className="staff-stat-label">Allergy Alerts</span>
          <strong className={`staff-stat-value ${allergyCount > 0 ? 'is-alert' : ''}`}>
            {allergyCount}
          </strong>
        </div>

        <div className="staff-stat-box">
          <span className="staff-stat-label">Consent Confirmed</span>
          <strong className="staff-stat-value">{consentCount}</strong>
        </div>
      </div>

      {/* Recent Patient Records */}
      <div className="staff-recent-panel">
        <div className="staff-recent-head">
          <h3>Recent Records</h3>
          {totalCount > 0 && (
            <button
              type="button"
              className="staff-view-all-link"
              onClick={() => onNavigateStaffSection('staff-records')}
            >
              View All ({totalCount}) &rarr;
            </button>
          )}
        </div>

        {recentRecords.length === 0 ? (
          <div className="staff-empty">
            <p>No patient records saved yet.</p>
            <div className="staff-empty-btns">
              <button
                type="button"
                className="btn-primary"
                onClick={onStartWalkIn}
              >
                Add Patient
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={onLoadSampleRecord}
              >
                Add Sample Record
              </button>
            </div>
          </div>
        ) : (
          <div className="staff-table-wrap">
            <table className="staff-mini-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Patient</th>
                  <th>Visit Type</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {recentRecords.map((patient) => (
                  <tr key={patient.id}>
                    <td>
                      <span className="staff-id">{patient.id}</span>
                    </td>
                    <td>
                      <div className="staff-name-cell">
                        <strong>{patient.fullLegalName || 'Unnamed'}</strong>
                        {patient.hasAllergyAlert() && (
                          <span className="staff-allergy-tag">Allergy</span>
                        )}
                      </div>
                    </td>
                    <td>{patient.visitType}</td>
                    <td>
                      <div className="staff-row-actions">
                        <button
                          type="button"
                          className="table-btn"
                          onClick={() => onInspectPatient(patient)}
                        >
                          View
                        </button>
                        <button
                          type="button"
                          className="table-btn"
                          onClick={() => onEditRecord(patient)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="table-btn"
                          onClick={() => onExportSingle(patient)}
                        >
                          Excel
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
