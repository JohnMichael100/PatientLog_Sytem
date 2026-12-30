import React, { useEffect } from 'react';
import { PatientRecord } from '../../models/PatientRecord';
import './PatientChartModal.css';

/**
 * ============================================================================
 * PatientChartModal Component
 * ============================================================================
 * Root-level modal for inspecting a saved patient's complete record cleanly,
 * with explicit Exit / Close controls and Escape key support.
 */
export function PatientChartModal({
  patient,
  onClose,
  onEdit,
  onExport,
  onDelete
}) {
  useEffect(() => {
    if (!patient) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        onClose();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [patient, onClose]);

  if (!patient) {
    return null;
  }

  const record = new PatientRecord(patient);
  const hasAllergy = record.hasAllergyAlert();

  return (
    <div
      className="chart-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="chart-title"
      onClick={onClose}
    >
      <div
        className="chart-dialog"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Top Bar with Clear Exit Button */}
        <div className="chart-header">
          <div className="chart-header-meta">
            <div className="chart-id-row">
              <span className="chart-id-tag">{record.id}</span>
              <span className="chart-date">{record.createdAt}</span>
            </div>
            <h3 id="chart-title" className="chart-patient-name">
              {record.fullLegalName || 'Unnamed Patient'}
            </h3>
            <p className="chart-patient-sub">
              {record.age ? `${record.age} yrs` : 'Age N/A'} &bull;{' '}
              {record.sexGender || '—'} &bull; {record.visitType}
            </p>
          </div>

          <button
            type="button"
            className="chart-exit-btn"
            onClick={onClose}
            aria-label="Exit patient chart"
          >
            Exit &times;
          </button>
        </div>

        {/* Clinical Allergy Warning Strip */}
        {hasAllergy && (
          <div className="chart-allergy-strip" role="alert">
            <strong>Allergy Alert:</strong>{' '}
            {[
              record.drugAllergies && record.drugAllergies.toLowerCase() !== 'none'
                ? `Drugs: ${record.drugAllergies}`
                : '',
              record.foodEnvAllergies && record.foodEnvAllergies.toLowerCase() !== 'none'
                ? `Food/Env: ${record.foodEnvAllergies}`
                : '',
              record.allergyReactions ? `Reaction: ${record.allergyReactions}` : ''
            ]
              .filter(Boolean)
              .join(' | ')}
          </div>
        )}

        {/* Scrollable Structured Record Body */}
        <div className="chart-body">
          {record.getGoogleFormSections().map((section) => (
            <div key={section.id} className="chart-section">
              <h4 className="chart-section-title">{section.shortTitle}</h4>
              <div className="chart-fields-grid">
                {section.questions.map((q) => (
                  <div
                    key={q.key}
                    className={`chart-field ${q.multiline ? 'chart-field--wide' : ''}`}
                  >
                    <span className="chart-field-label">
                      {q.label.replace(/\s*\*$/, '')}
                    </span>
                    <span className="chart-field-value">
                      {q.value && String(q.value).trim() !== '' ? q.value : '—'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Sticky Footer with Actions + Exit Button */}
        <div className="chart-footer">
          <div className="chart-footer-left">
            <button
              type="button"
              className="btn-secondary"
              onClick={onClose}
            >
              Exit
            </button>
          </div>
          <div className="chart-footer-right">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => onEdit(record)}
            >
              Edit Record
            </button>
            <button
              type="button"
              className="btn-primary"
              onClick={() => onExport(record)}
            >
              Export Excel
            </button>
            <button
              type="button"
              className="btn-danger"
              onClick={() => onDelete(record)}
            >
              Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
