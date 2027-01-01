import React from 'react';
import { PATIENT_INTAKE_STEPS } from '../../constants/intakeSteps';
import { LockIcon } from '../LockIcon';
import './FormStepper.css';

export function FormStepper({ activeTab, onSelectTab, formProgress, sectionErrors }) {
  return (
    <div className="form-stepper-bar" role="navigation" aria-label="Form Steps">
      <div className="form-stepper-list">
        {PATIENT_INTAKE_STEPS.map((step) => {
          const isActive = step.id === activeTab;
          const isUnlocked = Boolean(formProgress?.unlockedSteps?.[step.id]);
          const isLocked = !isUnlocked;
          const isComplete = Boolean(formProgress?.sections?.[step.id]?.isComplete);
          const hasError = Boolean(sectionErrors?.[step.id]);

          return (
            <button
              key={step.id}
              type="button"
              disabled={isLocked}
              title={isLocked ? 'Complete previous step to unlock' : undefined}
              className={`stepper-item ${isActive ? 'is-active' : ''} ${
                isLocked ? 'is-locked' : ''
              } ${isComplete ? 'is-complete' : ''} ${hasError ? 'is-error' : ''}`}
              onClick={() => onSelectTab(step.id)}
            >
              <span className="stepper-num">
                {isLocked ? (
                  <LockIcon size={11} />
                ) : hasError ? (
                  '!'
                ) : isComplete ? (
                  '✓'
                ) : (
                  step.num
                )}
              </span>
              <span className="stepper-text">{step.shortTitle}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
