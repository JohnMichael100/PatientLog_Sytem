import React from 'react';
import { ValidationService } from '../../services/ValidationService';
import './IdentitySection.css';

/**
 * ============================================================================
 * IdentitySection Component (Section 1)
 * ============================================================================
 * Collects legal identity, date of birth (restricted to today or earlier),
 * auto-calculated age, gender, and contact details.
 */
export function IdentitySection({ formData, errors, onFieldChange }) {
  const maxBirthDate = ValidationService.getTodayLocalISO();

  return (
    <section className="identity-section" aria-labelledby="identity-heading">
      <div className="identity-header">
        <h2 id="identity-heading" className="identity-title">
          1. Identity &amp; Contact
        </h2>
      </div>

      <div className="identity-grid">
        <div className="identity-field identity-field-full">
          <label htmlFor="fullLegalName" className="identity-label">
            Full Legal Name <span className="identity-required">*</span>
          </label>
          <input
            id="fullLegalName"
            name="fullLegalName"
            type="text"
            className={`identity-input ${errors.fullLegalName ? 'has-error' : ''}`}
            placeholder="e.g., Juan Dela Cruz"
            value={formData.fullLegalName}
            onChange={(e) => onFieldChange('fullLegalName', e.target.value)}
          />
          {errors.fullLegalName && (
            <span className="identity-error-text">{errors.fullLegalName}</span>
          )}
        </div>

        <div className="identity-field">
          <label htmlFor="dateOfBirth" className="identity-label">
            Date of Birth <span className="identity-required">*</span>
          </label>
          <input
            id="dateOfBirth"
            name="dateOfBirth"
            type="date"
            max={maxBirthDate}
            className={`identity-input ${errors.dateOfBirth ? 'has-error' : ''}`}
            value={formData.dateOfBirth}
            onChange={(e) => onFieldChange('dateOfBirth', e.target.value)}
          />
          {errors.dateOfBirth && (
            <span className="identity-error-text">{errors.dateOfBirth}</span>
          )}
        </div>

        <div className="identity-field">
          <label htmlFor="age" className="identity-label">
            Age
          </label>
          <input
            id="age"
            name="age"
            type="number"
            min="0"
            max="130"
            className="identity-input"
            placeholder="Auto-calculated"
            value={formData.age}
            onChange={(e) => onFieldChange('age', e.target.value)}
          />
        </div>

        <div className="identity-field">
          <label htmlFor="sexGender" className="identity-label">
            Sex / Gender <span className="identity-required">*</span>
          </label>
          <select
            id="sexGender"
            name="sexGender"
            className={`identity-select ${errors.sexGender ? 'has-error' : ''}`}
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
            <span className="identity-error-text">{errors.sexGender}</span>
          )}
        </div>

        <div className="identity-field">
          <label htmlFor="preferredPronouns" className="identity-label">
            Preferred Pronouns
          </label>
          <input
            id="preferredPronouns"
            name="preferredPronouns"
            type="text"
            className="identity-input"
            placeholder="Optional"
            value={formData.preferredPronouns}
            onChange={(e) => onFieldChange('preferredPronouns', e.target.value)}
          />
        </div>

        <div className="identity-field">
          <label htmlFor="phoneNumber" className="identity-label">
            Phone Number <span className="identity-required">*</span>
          </label>
          <input
            id="phoneNumber"
            name="phoneNumber"
            type="tel"
            className={`identity-input ${errors.phoneNumber ? 'has-error' : ''}`}
            placeholder="+63 917 123 4567"
            value={formData.phoneNumber}
            onChange={(e) => onFieldChange('phoneNumber', e.target.value)}
          />
          {errors.phoneNumber && (
            <span className="identity-error-text">{errors.phoneNumber}</span>
          )}
        </div>

        <div className="identity-field">
          <label htmlFor="emailAddress" className="identity-label">
            Email Address
          </label>
          <input
            id="emailAddress"
            name="emailAddress"
            type="email"
            className={`identity-input ${errors.emailAddress ? 'has-error' : ''}`}
            placeholder="name@example.com"
            value={formData.emailAddress}
            onChange={(e) => onFieldChange('emailAddress', e.target.value)}
          />
          {errors.emailAddress && (
            <span className="identity-error-text">{errors.emailAddress}</span>
          )}
        </div>

        <div className="identity-field identity-field-full">
          <label htmlFor="residentialAddress" className="identity-label">
            Residential Address
          </label>
          <textarea
            id="residentialAddress"
            name="residentialAddress"
            rows="2"
            className="identity-textarea"
            placeholder="Street, Barangay, City, Province"
            value={formData.residentialAddress}
            onChange={(e) => onFieldChange('residentialAddress', e.target.value)}
          />
        </div>

        <div className="identity-field">
          <label htmlFor="occupation" className="identity-label">
            Occupation
          </label>
          <input
            id="occupation"
            name="occupation"
            type="text"
            className="identity-input"
            placeholder="e.g., Student, Engineer"
            value={formData.occupation}
            onChange={(e) => onFieldChange('occupation', e.target.value)}
          />
        </div>

        <div className="identity-field">
          <label htmlFor="preferredLanguage" className="identity-label">
            Preferred Language
          </label>
          <input
            id="preferredLanguage"
            name="preferredLanguage"
            type="text"
            className="identity-input"
            placeholder="e.g., English, Cebuano"
            value={formData.preferredLanguage}
            onChange={(e) => onFieldChange('preferredLanguage', e.target.value)}
          />
        </div>

        <div className="identity-field identity-field-full">
          <label htmlFor="communicationNeeds" className="identity-label">
            Communication Needs
          </label>
          <input
            id="communicationNeeds"
            name="communicationNeeds"
            type="text"
            className="identity-input"
            placeholder="Interpreter, hearing assistance, etc. (optional)"
            value={formData.communicationNeeds}
            onChange={(e) => onFieldChange('communicationNeeds', e.target.value)}
          />
        </div>
      </div>
    </section>
  );
}
