import React from 'react';
import './PatientReviewSection.css';

export function PatientReviewSection({
  formData,
  errors,
  submittedRecord,
  isEditingExisting,
  canFinishForm,
  onEditSection,
  onSaveCopy,
  onRequestSubmit,
  onStartNew,
  onSwitchToStaff
}) {
  const sections = formData.getGoogleFormSections();
  const errorEntries = Object.entries(errors || {});

  if (submittedRecord) {
    return (
      <section className="review-section" aria-live="polite">
        <div className="review-done-card">
          <h2 className="review-done-title">Form Submitted</h2>
          <p className="review-done-meta">
            {submittedRecord.fullLegalName} &bull; {submittedRecord.id}
          </p>

          <div className="review-done-actions">
            <button
              type="button"
              className="btn-primary"
              onClick={() => onSaveCopy(submittedRecord)}
            >
              Save a Copy (.xlsx)
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={onStartNew}
            >
              New Form
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={onSwitchToStaff}
            >
              Open Staff Portal
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="review-section" aria-labelledby="review-heading">
      <div className="review-header">
        <h2 id="review-heading" className="review-title">
          4. Review &amp; Submit
        </h2>
      </div>

      {errorEntries.length > 0 && (
        <div className="review-alert-box" role="alert">
          <strong>Missing required fields:</strong>
          <ul>
            {errorEntries.map(([field, msg]) => (
              <li key={field}>{msg}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="review-cards-stack">
        {sections.map((section) => (
          <div key={section.id} className="review-card">
            <div className="review-card-header">
              <h3>{section.shortTitle}</h3>
              <button
                type="button"
                className="review-edit-btn"
                onClick={() => onEditSection(section.id)}
              >
                Edit
              </button>
            </div>

            <div className="review-fields-grid">
              {section.questions.map((q) => {
                const isEmpty = !q.value || String(q.value).trim() === '';
                return (
                  <div
                    key={q.key}
                    className={`review-field-item ${q.multiline ? 'is-wide' : ''}`}
                  >
                    <span className="review-field-label">
                      {q.label.replace(/\s*\*$/, '')}
                    </span>
                    <span
                      className={`review-field-value ${
                        q.required && isEmpty ? 'is-missing' : isEmpty ? 'is-empty' : ''
                      }`}
                    >
                      {isEmpty ? (q.required ? 'Required' : '—') : q.value}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="review-submit-bar">
        <button
          type="button"
          className="btn-secondary"
          onClick={() => onEditSection('medical')}
        >
          Back
        </button>

        <div className="review-submit-right">
          <button
            type="button"
            className="btn-secondary"
            disabled={!canFinishForm}
            title={
              canFinishForm
                ? 'Download your own Excel copy of this form'
                : 'Complete the entire form to save a copy'
            }
            onClick={() => onSaveCopy()}
          >
            Save a Copy
          </button>

          <button
            type="button"
            className="btn-primary"
            disabled={!canFinishForm}
            title={
              canFinishForm
                ? 'Submit completed intake form'
                : 'Complete the entire form to submit'
            }
            onClick={onRequestSubmit}
          >
            {isEditingExisting ? 'Update & Submit' : 'Submit'}
          </button>
        </div>
      </div>
    </section>
  );
}
