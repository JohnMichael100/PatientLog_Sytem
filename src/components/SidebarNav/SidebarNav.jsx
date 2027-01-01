import React from 'react';
import { PATIENT_INTAKE_STEPS, STAFF_NAV_ITEMS } from '../../constants/intakeSteps';
import { LockIcon } from '../LockIcon';
import './SidebarNav.css';

export function SidebarNav({
  activePortal,
  activeTab,
  onSelectTab,
  savedCount,
  formProgress,
  sectionErrors
}) {
  if (activePortal === 'staff') {
    return (
      <aside className="sidebar-nav" aria-label="Medical Staff Navigation">
        <div className="sidebar-heading">Medical Staff</div>
        <ul className="sidebar-list">
          {STAFF_NAV_ITEMS.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                className={`sidebar-item-btn ${activeTab === item.id ? 'active' : ''}`}
                onClick={() => onSelectTab(item.id)}
              >
                <span>{item.label}</span>
                {item.showCount && (
                  <span className="sidebar-badge">{savedCount}</span>
                )}
              </button>
            </li>
          ))}
        </ul>
      </aside>
    );
  }

  const navItems = [
    { id: 'patient-dashboard', label: 'Dashboard', isStep: false },
    ...PATIENT_INTAKE_STEPS.map((step) => ({
      id: step.id,
      label: step.navLabel,
      isStep: true
    }))
  ];

  return (
    <aside className="sidebar-nav" aria-label="Patient Intake Navigation">
      <div className="sidebar-heading">Patient Portal</div>
      <ul className="sidebar-list">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          const isUnlocked = Boolean(formProgress?.unlockedSteps?.[item.id]);
          const isLocked = item.isStep && !isUnlocked;
          const isDone = item.isStep && Boolean(formProgress?.sections?.[item.id]?.isComplete);
          const hasError = item.isStep && Boolean(sectionErrors?.[item.id]);

          return (
            <li key={item.id}>
              <button
                type="button"
                disabled={isLocked}
                title={isLocked ? 'Complete previous step to unlock' : undefined}
                className={`sidebar-item-btn ${isActive ? 'active' : ''} ${
                  isLocked ? 'is-locked' : ''
                } ${hasError ? 'has-error' : ''}`}
                onClick={() => onSelectTab(item.id)}
              >
                <span>{item.label}</span>
                {isLocked ? (
                  <span className="sidebar-dot dot-locked" aria-label="Locked">
                    <LockIcon size={11} />
                  </span>
                ) : hasError ? (
                  <span className="sidebar-dot dot-error" title="Missing required fields">
                    !
                  </span>
                ) : isDone ? (
                  <span className="sidebar-dot dot-done" title="Complete">
                    &#10003;
                  </span>
                ) : null}
              </button>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
