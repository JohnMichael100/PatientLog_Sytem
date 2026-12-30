import React from 'react';
import swuLogo from '../../images/SWU_LOGO.png';
import './PatientDashboard.css';

/**
 * ============================================================================
 * PatientDashboard Component
 * ============================================================================
 * Simple, low-text patient home screen for starting or jumping to any
 * intake section.
 */
export function PatientDashboard({
  formData,
  completionSummary,
  sectionErrors,
  onNavigateSection,
  onFillDemo
}) {
  const { overallPercent, readyToSubmit, sections } = completionSummary;

  const sectionCards = [
    {
      id: 'identity',
      title: '1. Identity & Contact',
      info: sections.identity,
      hasError: Boolean(sectionErrors?.identity)
    },
    {
      id: 'emergency',
      title: '2. Emergency & Coverage',
      info: sections.emergency,
      hasError: Boolean(sectionErrors?.emergency)
    },
    {
      id: 'clinical',
      title: '3. Clinical Snapshot',
      info: sections.clinical,
      hasError: Boolean(sectionErrors?.clinical)
    },
    {
      id: 'checkup',
      title: '4. Check-up & Vitals',
      info: sections.checkup,
      hasError: false
    }
  ];

  return (
    <section className="patient-dash" aria-labelledby="patient-dash-title">
      {/* Compact Header Row */}
      <div className="patient-top-card">
        <div className="patient-top-left">
          <img src={swuLogo} alt="SWU PHINMA Logo" className="patient-top-logo" />
          <div>
            <h2 id="patient-dash-title" className="patient-title">
              Patient Intake Form
            </h2>
            <p className="patient-meta">
              Reference ID: {formData.id} &bull; {overallPercent}% Complete
            </p>
          </div>
        </div>

        <div className="patient-top-actions">
          <button
            type="button"
            className="btn-primary"
            onClick={() =>
              onNavigateSection(readyToSubmit ? 'patient-review' : 'identity')
            }
          >
            {readyToSubmit
              ? 'Review & Submit'
              : overallPercent > 0
              ? 'Continue Form'
              : 'Start Form'}
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={onFillDemo}
          >
            Load Sample
          </button>
        </div>
      </div>

      {/* Simple Progress Bar */}
      <div className="patient-progress-bar" aria-label={`Form progress ${overallPercent}%`}>
        <div
          className="patient-progress-fill"
          style={{ width: `${overallPercent}%` }}
        />
      </div>

      {/* 4 Clean Section Cards */}
      <div className="patient-sections-grid">
        {sectionCards.map((card) => {
          const statusClass = card.hasError
            ? 'is-error'
            : card.info.isComplete
            ? 'is-done'
            : 'is-pending';

          const statusText = card.hasError
            ? 'Incomplete'
            : card.info.isComplete
            ? 'Complete'
            : card.id === 'checkup'
            ? 'Optional'
            : 'Not started';

          return (
            <button
              key={card.id}
              type="button"
              className="patient-sec-card"
              onClick={() => onNavigateSection(card.id)}
            >
              <div className="patient-sec-top">
                <span className="patient-sec-title">{card.title}</span>
                <span className={`patient-sec-status ${statusClass}`}>
                  {statusText}
                </span>
              </div>
              <div className="patient-sec-bottom">
                <span>
                  {card.info.totalRequired > 0
                    ? `${card.info.filledCount} / ${card.info.totalRequired} required`
                    : `${card.info.filledCount} filled`}
                </span>
                <span className="patient-sec-link">Open &rarr;</span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
