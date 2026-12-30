import React from 'react';
import './SidebarNav.css';

/**
 * ============================================================================
 * SidebarNav Component
 * ============================================================================
 * Clean, minimal vertical menu on desktop that collapses into a responsive
 * horizontal tab bar on tablet and mobile screens.
 */
export function SidebarNav({
  activePortal,
  activeTab,
  onSelectTab,
  savedCount,
  completionSummary,
  sectionErrors
}) {
  const isStaff = activePortal === 'staff';

  if (isStaff) {
    const staffItems = [
      { id: 'staff-dashboard', label: 'Overview' },
      { id: 'staff-records', label: 'Patient Records', badge: savedCount },
      { id: 'staff-reports', label: 'Excel Export' }
    ];

    return (
      <aside className="sidebar-nav" aria-label="Medical Staff Navigation">
        <div className="sidebar-heading">Medical Staff</div>
        <ul className="sidebar-list">
          {staffItems.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                className={`sidebar-item-btn ${activeTab === item.id ? 'active' : ''}`}
                onClick={() => onSelectTab(item.id)}
              >
                <span>{item.label}</span>
                {typeof item.badge === 'number' && (
                  <span className="sidebar-badge">{item.badge}</span>
                )}
              </button>
            </li>
          ))}
        </ul>
      </aside>
    );
  }

  const patientSteps = [
    { id: 'patient-dashboard', label: 'Dashboard' },
    { id: 'identity', label: '1. Identity & Contact', key: 'identity' },
    { id: 'emergency', label: '2. Emergency & Coverage', key: 'emergency' },
    { id: 'clinical', label: '3. Clinical Snapshot', key: 'clinical' },
    { id: 'checkup', label: '4. Check-up & Vitals', key: 'checkup' },
    { id: 'patient-review', label: '5. Review & Submit' }
  ];

  return (
    <aside className="sidebar-nav" aria-label="Patient Intake Navigation">
      <div className="sidebar-heading">Patient Portal</div>
      <ul className="sidebar-list">
        {patientSteps.map((step) => {
          const isActive = activeTab === step.id;
          const isDone = step.key && completionSummary?.sections?.[step.key]?.isComplete;
          const hasError = step.key && Boolean(sectionErrors?.[step.key]);

          return (
            <li key={step.id}>
              <button
                type="button"
                className={`sidebar-item-btn ${isActive ? 'active' : ''} ${
                  hasError ? 'has-error' : ''
                }`}
                onClick={() => onSelectTab(step.id)}
              >
                <span>{step.label}</span>
                {hasError ? (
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
