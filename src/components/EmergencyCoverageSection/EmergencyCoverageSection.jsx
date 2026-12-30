import React from 'react';
import './EmergencyCoverageSection.css';

/**
 * ============================================================================
 * EmergencyCoverageSection Component (Section 2)
 * ============================================================================
 */
export function EmergencyCoverageSection({ formData, errors, onFieldChange }) {
  return (
    <section className="emergency-section" aria-labelledby="emergency-heading">
      <div className="emergency-header">
        <h2 id="emergency-heading" className="emergency-title">
          2. Emergency &amp; Coverage
        </h2>
      </div>

      <div className="emergency-group-card">
        <h3 className="emergency-group-title">Emergency Contact</h3>

        <div className="emergency-grid">
          <div className="emergency-field">
            <label htmlFor="emergencyContactName" className="emergency-label">
              Contact Name <span className="emergency-required">*</span>
            </label>
            <input
              id="emergencyContactName"
              name="emergencyContactName"
              type="text"
              className={`emergency-input ${errors.emergencyContactName ? 'has-error' : ''}`}
              placeholder="Full name"
              value={formData.emergencyContactName}
              onChange={(e) => onFieldChange('emergencyContactName', e.target.value)}
            />
            {errors.emergencyContactName && (
              <span className="emergency-error-text">{errors.emergencyContactName}</span>
            )}
          </div>

          <div className="emergency-field">
            <label htmlFor="emergencyContactRelationship" className="emergency-label">
              Relationship
            </label>
            <input
              id="emergencyContactRelationship"
              name="emergencyContactRelationship"
              type="text"
              className="emergency-input"
              placeholder="e.g., Mother, Spouse"
              value={formData.emergencyContactRelationship}
              onChange={(e) => onFieldChange('emergencyContactRelationship', e.target.value)}
            />
          </div>

          <div className="emergency-field emergency-field-full">
            <label htmlFor="emergencyContactPhone" className="emergency-label">
              Phone Number <span className="emergency-required">*</span>
            </label>
            <input
              id="emergencyContactPhone"
              name="emergencyContactPhone"
              type="tel"
              className={`emergency-input ${errors.emergencyContactPhone ? 'has-error' : ''}`}
              placeholder="+63 918 555 0199"
              value={formData.emergencyContactPhone}
              onChange={(e) => onFieldChange('emergencyContactPhone', e.target.value)}
            />
            {errors.emergencyContactPhone && (
              <span className="emergency-error-text">{errors.emergencyContactPhone}</span>
            )}
          </div>
        </div>
      </div>

      <div className="emergency-group-card">
        <h3 className="emergency-group-title">Insurance &amp; Billing</h3>

        <div className="emergency-grid">
          <div className="emergency-field">
            <label htmlFor="philHealthId" className="emergency-label">
              PhilHealth ID
            </label>
            <input
              id="philHealthId"
              name="philHealthId"
              type="text"
              className="emergency-input"
              placeholder="Optional"
              value={formData.philHealthId}
              onChange={(e) => onFieldChange('philHealthId', e.target.value)}
            />
          </div>

          <div className="emergency-field">
            <label htmlFor="billingPreference" className="emergency-label">
              Billing Preference
            </label>
            <select
              id="billingPreference"
              name="billingPreference"
              className="emergency-select"
              value={formData.billingPreference}
              onChange={(e) => onFieldChange('billingPreference', e.target.value)}
            >
              <option value="Self-Pay">Self-Pay</option>
              <option value="PhilHealth">PhilHealth</option>
              <option value="HMO / Private Insurance">HMO / Private Insurance</option>
              <option value="HMO + PhilHealth">HMO + PhilHealth</option>
              <option value="Company Sponsored">Company Sponsored</option>
            </select>
          </div>

          <div className="emergency-field">
            <label htmlFor="hmoProvider" className="emergency-label">
              HMO Provider
            </label>
            <input
              id="hmoProvider"
              name="hmoProvider"
              type="text"
              className="emergency-input"
              placeholder="e.g., Maxicare, Intellicare"
              value={formData.hmoProvider}
              onChange={(e) => onFieldChange('hmoProvider', e.target.value)}
            />
          </div>

          <div className="emergency-field">
            <label htmlFor="hmoPlanId" className="emergency-label">
              HMO Member ID
            </label>
            <input
              id="hmoPlanId"
              name="hmoPlanId"
              type="text"
              className="emergency-input"
              placeholder="Optional"
              value={formData.hmoPlanId}
              onChange={(e) => onFieldChange('hmoPlanId', e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="emergency-group-card">
        <h3 className="emergency-group-title">Consent</h3>

        <div className="emergency-consent-list">
          <label className="emergency-checkbox-row">
            <input
              type="checkbox"
              checked={formData.consentToTreat}
              onChange={(e) => onFieldChange('consentToTreat', e.target.checked)}
            />
            <span>
              <strong>Consent to Medical Evaluation &amp; Treatment</strong>{' '}
              <span className="emergency-required">*</span>
            </span>
          </label>
          {errors.consentToTreat && (
            <span className="emergency-error-text">{errors.consentToTreat}</span>
          )}

          <label className="emergency-checkbox-row">
            <input
              type="checkbox"
              checked={formData.consentToShareRecords}
              onChange={(e) => onFieldChange('consentToShareRecords', e.target.checked)}
            />
            <span>
              <strong>Authorize Billing &amp; Insurance Sharing</strong>
            </span>
          </label>
        </div>
      </div>
    </section>
  );
}
