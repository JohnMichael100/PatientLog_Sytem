import React, { useEffect, useState } from 'react';
import swuLogo from '../../images/SWU_LOGO.png';
import './LoadingScreen.css';

/**
 * ============================================================================
 * LoadingScreen Component
 * ============================================================================
 * Simple, clean opening screen showing the SWU PHINMA logo and progress bar.
 */
export function LoadingScreen({ onComplete }) {
  const [progress, setProgress] = useState(15);
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    const t1 = setTimeout(() => setProgress(65), 250);
    const t2 = setTimeout(() => setProgress(100), 650);
    const t3 = setTimeout(() => setIsExiting(true), 920);
    const t4 = setTimeout(() => onComplete(), 1180);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
    };
  }, [onComplete]);

  return (
    <div
      className={`loading-overlay ${isExiting ? 'loading-overlay--exiting' : ''}`}
      role="status"
      aria-label="Loading SWU CareTrack"
    >
      <div className="loading-box">
        <img
          src={swuLogo}
          alt="Southwestern University PHINMA Logo"
          className="loading-logo"
        />
        <h1 className="loading-title">SWU CareTrack</h1>
        <p className="loading-sub">Healthcare Intake System</p>

        <div className="loading-bar-track" aria-hidden="true">
          <div className="loading-bar-fill" style={{ width: `${progress}%` }} />
        </div>
      </div>
    </div>
  );
}
