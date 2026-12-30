import React from 'react';
import './FormStepper.css';

/**
 * ============================================================================
 * FormStepper Component
 * ============================================================================
 * Compact horizontal step navigation bar for the intake form.
 */
export function FormStepper({ activeTab, onSelectTab, completionSummary, sectionErrors }) {
  const steps = [
    { id: 'identity', num: 1, title: 'Identity', key: 'identity' },
    { id: 'emergency', num: 2, title: 'Emergency', key: 'emergency' },
    { id: 'clinical', num: 3, title: 'Clinical', key: 'clinical' },
    { id: 'checkup', num: 4, title: 'Vitals', key: 'checkup' },
    { id: 'patient-review', num: 5, title: 'Review', key: 'review' }
  ];

  return (
    <div className="form-stepper-bar" role="navigation" aria-label="Form Steps">
      <div className="form-stepper-list">
        {steps.map((step) => {
          const isActive = step.id === activeTab;
          const isComplete =
            step.key !== 'review' && completionSummary?.sections?.[step.key]?.isComplete;
          const hasError = step.key !== 'review' && Boolean(sectionErrors?.[step.key]);

          return (
            <button
              key={step.id}
              type="button"
              className={`stepper-item ${isActive ? 'is-active' : ''} ${
                isComplete ? 'is-complete' : ''
              } ${hasError ? 'is-error' : ''}`}
              onClick={() => onSelectTab(step.id)}
            >
              <span className="stepper-num">
                {hasError ? '!' : isComplete ? '✓' : step.num}
              </span>
              <span className="stepper-text">{step.title}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
