import React from 'react';
import '../../styles/form-sections.css';

export function EmergencyCoverageSection({ formData, errors, onFieldChange }) {
  return (
    <section className="form-section" aria-labelledby="emergency-heading">
      <div className="form-section-header">
        <h2 id="emergency-heading" className="form-section-title">
          2. Emergency &amp; Coverage
        </h2>
      </div>

      <div className="form-group-card">
        <h3 className="form-group-title">Emergency Contact</h3>

        <div className="form-grid">
          <div className="form-field">
            <label htmlFor="emergencyContactName" className="form-label">
              Contact Name <span className="form-required">*</span>
            </label>
            <input
              id="emergencyContactName"
              name="emergencyContactName"
              type="text"
              className={`form-input ${errors.emergencyContactName ? 'has-error' : ''}`}
              placeholder="Full name"
              value={formData.emergencyContactName}
              onChange={(e) => onFieldChange('emergencyContactName', e.target.value)}
            />
            {errors.emergencyContactName && (
              <span className="form-error-text">{errors.emergencyContactName}</span>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="emergencyContactRelationship" className="form-label">
              Relationship
            </label>
            <input
              id="emergencyContactRelationship"
              name="emergencyContactRelationship"
              type="text"
              className="form-input"
              placeholder="e.g., Mother, Spouse"
              value={formData.emergencyContactRelationship}
              onChange={(e) => onFieldChange('emergencyContactRelationship', e.target.value)}
            />
          </div>

          <div className="form-field form-field-full">
            <label htmlFor="emergencyContactPhone" className="form-label">
              Phone Number <span className="form-required">*</span>
            </label>
            <input
              id="emergencyContactPhone"
              name="emergencyContactPhone"
              type="tel"
              inputMode="tel"
              className={`form-input ${errors.emergencyContactPhone ? 'has-error' : ''}`}
              placeholder="+63 918 555 0199"
              value={formData.emergencyContactPhone}
              onChange={(e) => onFieldChange('emergencyContactPhone', e.target.value)}
            />
            {errors.emergencyContactPhone && (
              <span className="form-error-text">{errors.emergencyContactPhone}</span>
            )}
          </div>
        </div>
      </div>

      <div className="form-group-card">
        <h3 className="form-group-title">Insurance &amp; Billing</h3>

        <div className="form-grid">
          <div className="form-field">
            <label htmlFor="philHealthId" className="form-label">
              PhilHealth ID
            </label>
            <input
              id="philHealthId"
              name="philHealthId"
              type="text"
              className="form-input"
              placeholder="Optional"
              value={formData.philHealthId}
              onChange={(e) => onFieldChange('philHealthId', e.target.value)}
            />
          </div>

          <div className="form-field">
            <label htmlFor="billingPreference" className="form-label">
              Billing Preference
            </label>
            <select
              id="billingPreference"
              name="billingPreference"
              className="form-select"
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

          <div className="form-field">
            <label htmlFor="hmoProvider" className="form-label">
              HMO Provider
            </label>
            <input
              id="hmoProvider"
              name="hmoProvider"
              type="text"
              className="form-input"
              placeholder="e.g., Maxicare, Intellicare"
              value={formData.hmoProvider}
              onChange={(e) => onFieldChange('hmoProvider', e.target.value)}
            />
          </div>

          <div className="form-field">
            <label htmlFor="hmoPlanId" className="form-label">
              HMO Member ID
            </label>
            <input
              id="hmoPlanId"
              name="hmoPlanId"
              type="text"
              className="form-input"
              placeholder="Optional"
              value={formData.hmoPlanId}
              onChange={(e) => onFieldChange('hmoPlanId', e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="form-group-card">
        <h3 className="form-group-title">Consent</h3>

        <div className="form-consent-list">
          <label className="form-checkbox-row">
            <input
              type="checkbox"
              checked={formData.consentToTreat}
              onChange={(e) => onFieldChange('consentToTreat', e.target.checked)}
            />
            <span>
              <strong>Consent to Medical Evaluation &amp; Treatment</strong>{' '}
              <span className="form-required">*</span>
            </span>
          </label>
          {errors.consentToTreat && (
            <span className="form-error-text">{errors.consentToTreat}</span>
          )}

          <label className="form-checkbox-row">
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
