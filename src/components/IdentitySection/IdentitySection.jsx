import React from 'react';
import { ValidationService } from '../../services/ValidationService';
import '../../styles/form-sections.css';

export function IdentitySection({ formData, errors, onFieldChange }) {
  const maxBirthDate = ValidationService.getTodayLocalISO();

  return (
    <section className="form-section" aria-labelledby="identity-heading">
      <div className="form-section-header">
        <h2 id="identity-heading" className="form-section-title">
          1. Identity &amp; Contact
        </h2>
      </div>

      <div className="form-grid">
        <div className="form-field form-field-full">
          <label htmlFor="fullLegalName" className="form-label">
            Full Legal Name <span className="form-required">*</span>
          </label>
          <input
            id="fullLegalName"
            name="fullLegalName"
            type="text"
            className={`form-input ${errors.fullLegalName ? 'has-error' : ''}`}
            placeholder="e.g., Juan Dela Cruz"
            value={formData.fullLegalName}
            onChange={(e) => onFieldChange('fullLegalName', e.target.value)}
          />
          {errors.fullLegalName && (
            <span className="form-error-text">{errors.fullLegalName}</span>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="dateOfBirth" className="form-label">
            Date of Birth <span className="form-required">*</span>
          </label>
          <input
            id="dateOfBirth"
            name="dateOfBirth"
            type="date"
            max={maxBirthDate}
            className={`form-input ${errors.dateOfBirth ? 'has-error' : ''}`}
            value={formData.dateOfBirth}
            onChange={(e) => onFieldChange('dateOfBirth', e.target.value)}
          />
          {errors.dateOfBirth && (
            <span className="form-error-text">{errors.dateOfBirth}</span>
          )}
        </div>

        <div className="form-field">
          <span className="form-label">Age</span>
          <div className="form-readonly-display" aria-live="polite">
            {formData.age ? `${formData.age} yrs` : 'Auto-calculated'}
          </div>
        </div>

        <div className="form-field">
          <label htmlFor="sexGender" className="form-label">
            Sex / Gender <span className="form-required">*</span>
          </label>
          <select
            id="sexGender"
            name="sexGender"
            className={`form-select ${errors.sexGender ? 'has-error' : ''}`}
            value={formData.sexGender}
            onChange={(e) => onFieldChange('sexGender', e.target.value)}
          >
            <option value="">Select option</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Non-Binary">Non-Binary</option>
            <option value="Prefer not to say">Prefer not to say</option>
          </select>
          {errors.sexGender && (
            <span className="form-error-text">{errors.sexGender}</span>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="preferredPronouns" className="form-label">
            Preferred Pronouns
          </label>
          <input
            id="preferredPronouns"
            name="preferredPronouns"
            type="text"
            className="form-input"
            placeholder="Optional"
            value={formData.preferredPronouns}
            onChange={(e) => onFieldChange('preferredPronouns', e.target.value)}
          />
        </div>

        <div className="form-field">
          <label htmlFor="phoneNumber" className="form-label">
            Phone Number <span className="form-required">*</span>
          </label>
          <input
            id="phoneNumber"
            name="phoneNumber"
            type="tel"
            inputMode="tel"
            className={`form-input ${errors.phoneNumber ? 'has-error' : ''}`}
            placeholder="+63 917 123 4567"
            value={formData.phoneNumber}
            onChange={(e) => onFieldChange('phoneNumber', e.target.value)}
          />
          {errors.phoneNumber && (
            <span className="form-error-text">{errors.phoneNumber}</span>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="emailAddress" className="form-label">
            Email Address
          </label>
          <input
            id="emailAddress"
            name="emailAddress"
            type="email"
            className={`form-input ${errors.emailAddress ? 'has-error' : ''}`}
            placeholder="name@example.com"
            value={formData.emailAddress}
            onChange={(e) => onFieldChange('emailAddress', e.target.value)}
          />
          {errors.emailAddress && (
            <span className="form-error-text">{errors.emailAddress}</span>
          )}
        </div>

        <div className="form-field form-field-full">
          <label htmlFor="residentialAddress" className="form-label">
            Residential Address
          </label>
          <textarea
            id="residentialAddress"
            name="residentialAddress"
            rows="2"
            className="form-textarea"
            placeholder="Street, Barangay, City, Province"
            value={formData.residentialAddress}
            onChange={(e) => onFieldChange('residentialAddress', e.target.value)}
          />
        </div>

        <div className="form-field">
          <label htmlFor="occupation" className="form-label">
            Occupation
          </label>
          <input
            id="occupation"
            name="occupation"
            type="text"
            className="form-input"
            placeholder="e.g., Student, Engineer"
            value={formData.occupation}
            onChange={(e) => onFieldChange('occupation', e.target.value)}
          />
        </div>

        <div className="form-field">
          <label htmlFor="preferredLanguage" className="form-label">
            Preferred Language
          </label>
          <input
            id="preferredLanguage"
            name="preferredLanguage"
            type="text"
            className="form-input"
            placeholder="e.g., English, Cebuano"
            value={formData.preferredLanguage}
            onChange={(e) => onFieldChange('preferredLanguage', e.target.value)}
          />
        </div>

        <div className="form-field form-field-full">
          <label htmlFor="communicationNeeds" className="form-label">
            Communication Needs
          </label>
          <input
            id="communicationNeeds"
            name="communicationNeeds"
            type="text"
            className="form-input"
            placeholder="Interpreter, hearing assistance, etc. (optional)"
            value={formData.communicationNeeds}
            onChange={(e) => onFieldChange('communicationNeeds', e.target.value)}
          />
        </div>
      </div>
    </section>
  );
}
