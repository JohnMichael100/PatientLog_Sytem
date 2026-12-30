import React, { useState, useMemo } from 'react';
import { PatientRecord } from '../../models/PatientRecord';
import './RecordsTable.css';

/**
 * ============================================================================
 * RecordsTable Component (Medical Staff Patient Directory)
 * ============================================================================
 * Clean, searchable, filterable patient directory with View, Edit, Export,
 * and Delete actions. Clicking View opens the root-level PatientChartModal.
 */
export function RecordsTable({
  records,
  onInspectPatient,
  onEditRecord,
  onDeleteRecord,
  onExportSingle,
  onExportAll,
  onStartNew
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [visitFilter, setVisitFilter] = useState('ALL');
  const [allergyOnly, setAllergyOnly] = useState(false);

  const normalizedRecords = useMemo(
    () => records.map((item) => new PatientRecord(item)),
    [records]
  );

  const visitTypes = useMemo(() => {
    const unique = new Set(normalizedRecords.map((r) => r.visitType).filter(Boolean));
    return Array.from(unique);
  }, [normalizedRecords]);

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return normalizedRecords.filter((patient) => {
      if (visitFilter !== 'ALL' && patient.visitType !== visitFilter) return false;
      if (allergyOnly && !patient.hasAllergyAlert()) return false;
      if (!q) return true;
      return (
        (patient.fullLegalName || '').toLowerCase().includes(q) ||
        (patient.id || '').toLowerCase().includes(q) ||
        (patient.phoneNumber || '').toLowerCase().includes(q) ||
        (patient.chiefComplaint || '').toLowerCase().includes(q)
      );
    });
  }, [normalizedRecords, searchQuery, visitFilter, allergyOnly]);

  return (
    <section className="records-section" aria-labelledby="records-heading">
      <div className="records-top-bar">
        <h2 id="records-heading" className="records-title">
          Patient Records
        </h2>

        <div className="records-top-actions">
          <button type="button" className="btn-secondary" onClick={onStartNew}>
            New Intake
          </button>
          <button
            type="button"
            className="btn-primary"
            onClick={onExportAll}
            disabled={records.length === 0}
          >
            Export All ({records.length})
          </button>
        </div>
      </div>

      {records.length > 0 && (
        <div className="records-filter-bar">
          <input
            type="search"
            className="records-search-input"
            placeholder="Search name, ID, phone, complaint..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />

          <select
            aria-label="Filter by visit type"
            className="records-filter-select"
            value={visitFilter}
            onChange={(e) => setVisitFilter(e.target.value)}
          >
            <option value="ALL">All Visits</option>
            {visitTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>

          <label className="records-allergy-toggle">
            <input
              type="checkbox"
              checked={allergyOnly}
              onChange={(e) => setAllergyOnly(e.target.checked)}
            />
            <span>Allergy Alerts</span>
          </label>
        </div>
      )}

      {records.length === 0 ? (
        <div className="records-empty-box">
          <p>No saved patient records yet.</p>
          <button type="button" className="btn-primary" onClick={onStartNew}>
            Add Patient Record
          </button>
        </div>
      ) : filteredRecords.length === 0 ? (
        <div className="records-empty-box">
          <p>No matching records found.</p>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              setSearchQuery('');
              setVisitFilter('ALL');
              setAllergyOnly(false);
            }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="records-table-wrapper">
          <table className="records-table">
            <thead>
              <tr>
                <th>Record ID</th>
                <th>Patient</th>
                <th>Age / Sex</th>
                <th>Visit Type</th>
                <th>Chief Complaint</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredRecords.map((patient) => (
                <tr key={patient.id}>
                  <td>
                    <span className="records-id-text">{patient.id}</span>
                    <div className="records-sub">{patient.createdAt}</div>
                  </td>
                  <td>
                    <div className="records-name-row">
                      <strong>{patient.fullLegalName || 'Unnamed'}</strong>
                      {patient.hasAllergyAlert() && (
                        <span className="records-allergy-tag">Allergy</span>
                      )}
                    </div>
                    <div className="records-sub">{patient.phoneNumber}</div>
                  </td>
                  <td>
                    {patient.age ? `${patient.age} yrs` : '—'} &bull;{' '}
                    {patient.sexGender || '—'}
                  </td>
                  <td>{patient.visitType}</td>
                  <td>
                    {patient.chiefComplaint
                      ? patient.chiefComplaint.slice(0, 48) +
                        (patient.chiefComplaint.length > 48 ? '...' : '')
                      : '—'}
                  </td>
                  <td>
                    <div className="records-actions-cell">
                      <button
                        type="button"
                        className="records-btn-small records-btn-view"
                        onClick={() => onInspectPatient(patient)}
                      >
                        View
                      </button>

                      <button
                        type="button"
                        className="records-btn-small"
                        onClick={() => onEditRecord(patient)}
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        className="records-btn-small"
                        onClick={() => onExportSingle(patient)}
                      >
                        Excel
                      </button>

                      <button
                        type="button"
                        className="records-btn-small records-btn-delete"
                        onClick={() => onDeleteRecord(patient)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
