import React from 'react';
import swuLogo from '../../images/SWU_LOGO.png';
import './Header.css';

/**
 * ============================================================================
 * Header Component
 * ============================================================================
 * Simple institutional header with SWU PHINMA logo, portal switcher
 * (Patient vs. Medical Staff), and minimal action controls.
 */
export function Header({
  activePortal,
  onSwitchPortal,
  onFillDemo,
  onRequestResetForm,
  onStartWalkIn,
  onExportAll,
  totalSavedCount
}) {
  const isStaff = activePortal === 'staff';

  return (
    <header className="system-header">
      <div className="system-header-inner">
        <div className="header-brand">
          <img
            src={swuLogo}
            alt="SWU PHINMA Logo"
            className="header-logo"
          />
          <div>
            <h1 className="header-title">SWU CareTrack</h1>
            <p className="header-subtitle">Southwestern University PHINMA</p>
          </div>
        </div>

        <nav className="portal-tabs" aria-label="Portal Switcher">
          <button
            type="button"
            className={`portal-tab ${!isStaff ? 'active' : ''}`}
            onClick={() => onSwitchPortal('patient')}
            aria-pressed={!isStaff}
          >
            Patient
          </button>
          <button
            type="button"
            className={`portal-tab ${isStaff ? 'active' : ''}`}
            onClick={() => onSwitchPortal('staff')}
            aria-pressed={isStaff}
          >
            Medical Staff ({totalSavedCount})
          </button>
        </nav>

        <div className="header-actions">
          {!isStaff ? (
            <>
              <button
                type="button"
                className="btn-secondary header-btn"
                onClick={onFillDemo}
              >
                Sample Data
              </button>
              <button
                type="button"
                className="btn-secondary header-btn"
                onClick={onRequestResetForm}
              >
                Clear Form
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className="btn-secondary header-btn"
                onClick={onStartWalkIn}
              >
                New Intake
              </button>
              <button
                type="button"
                className="btn-primary header-btn"
                onClick={onExportAll}
                disabled={totalSavedCount === 0}
              >
                Export Excel
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
