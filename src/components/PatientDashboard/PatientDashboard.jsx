import React from 'react';
import swuLogo from '../../images/SWU_LOGO.png';
import { PATIENT_INTAKE_STEPS } from '../../constants/intakeSteps';
import { LockIcon } from '../LockIcon';
import './PatientDashboard.css';

export function PatientDashboard({
  formData,
  formProgress,
  sectionErrors,
  onNavigateSection,
  onFillDemo
}) {
  const { overallPercent, canFinishForm, nextIncompleteStep, sections } = formProgress;
  const formSteps = PATIENT_INTAKE_STEPS.filter((step) => step.id !== 'patient-review');

  const ctaLabel = canFinishForm
    ? 'Review & Submit'
    : overallPercent > 0
    ? 'Continue Form'
    : 'Start Form';

  return (
    <section className="patient-dash" aria-labelledby="patient-dash-title">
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
            onClick={() => onNavigateSection(nextIncompleteStep)}
          >
            {ctaLabel}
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

      <div className="patient-progress-bar" aria-label={`Form progress ${overallPercent}%`}>
        <div
          className="patient-progress-fill"
          style={{ width: `${overallPercent}%` }}
        />
      </div>

      <div className="patient-sections-grid">
        {formSteps.map((step) => {
          const info = sections[step.id];
          const isLocked = !info.isUnlocked;
          const hasError = Boolean(sectionErrors?.[step.id]);

          const statusClass = isLocked
            ? 'is-locked'
            : hasError
            ? 'is-error'
            : info.isComplete
            ? 'is-done'
            : 'is-pending';

          const statusText = isLocked
            ? 'Locked'
            : hasError
            ? 'Incomplete'
            : info.isComplete
            ? 'Complete'
            : 'Not started';

          return (
            <button
              key={step.id}
              type="button"
              disabled={isLocked}
              title={isLocked ? 'Complete the previous step to unlock' : undefined}
              className={`patient-sec-card ${isLocked ? 'is-locked' : ''}`}
              onClick={() => onNavigateSection(step.id)}
            >
              <div className="patient-sec-top">
                <span className="patient-sec-title">{step.title}</span>
                <span className={`patient-sec-status ${statusClass}`}>
                  {isLocked && <LockIcon size={11} />}
                  {statusText}
                </span>
              </div>
              <div className="patient-sec-bottom">
                <span>
                  {info.totalRequired > 0
                    ? `${info.filledCount} / ${info.totalRequired} required`
                    : `${info.filledCount} filled`}
                </span>
                <span className={isLocked ? 'patient-sec-locked-hint' : 'patient-sec-link'}>
                  {isLocked ? 'Complete previous step' : 'Open →'}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
