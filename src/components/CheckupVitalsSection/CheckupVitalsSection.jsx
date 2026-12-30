import React from 'react';
import './CheckupVitalsSection.css';

/**
 * ============================================================================
 * CheckupVitalsSection Component (Section 4)
 * ============================================================================
 */
export function CheckupVitalsSection({ formData, onFieldChange }) {
  return (
    <section className="checkup-section" aria-labelledby="checkup-heading">
      <div className="checkup-header">
        <h2 id="checkup-heading" className="checkup-title">
          4. Check-up &amp; Vitals
        </h2>
      </div>

      <div className="checkup-grid">
        <div className="checkup-field checkup-field-full">
          <label htmlFor="visitType" className="checkup-label">
            Visit Type
          </label>
          <select
            id="visitType"
            name="visitType"
            className="checkup-select"
            value={formData.visitType}
            onChange={(e) => onFieldChange('visitType', e.target.value)}
          >
            <option value="General Check-up">General Check-up / Annual Physical</option>
            <option value="Follow-up Consultation">Follow-up Consultation</option>
            <option value="Laboratory / Diagnostic Request">Laboratory / Diagnostic Request</option>
            <option value="Vaccination / Immunization">Vaccination / Immunization</option>
            <option value="Medical Certificate / Clearance">Medical Certificate / Clearance</option>
            <option value="Urgent Care / Acute Symptoms">Urgent Care / Acute Symptoms</option>
          </select>
        </div>

        <div className="checkup-field">
          <label htmlFor="bloodPressure" className="checkup-label">
            Blood Pressure (mmHg)
          </label>
          <input
            id="bloodPressure"
            name="bloodPressure"
            type="text"
            className="checkup-input"
            placeholder="120/80"
            value={formData.bloodPressure}
            onChange={(e) => onFieldChange('bloodPressure', e.target.value)}
          />
        </div>

        <div className="checkup-field">
          <label htmlFor="heartRate" className="checkup-label">
            Heart Rate (bpm)
          </label>
          <input
            id="heartRate"
            name="heartRate"
            type="number"
            min="30"
            max="220"
            className="checkup-input"
            placeholder="72"
            value={formData.heartRate}
            onChange={(e) => onFieldChange('heartRate', e.target.value)}
          />
        </div>

        <div className="checkup-field">
          <label htmlFor="temperatureCelsius" className="checkup-label">
            Temperature (°C)
          </label>
          <input
            id="temperatureCelsius"
            name="temperatureCelsius"
            type="number"
            step="0.1"
            min="34"
            max="43"
            className="checkup-input"
            placeholder="36.6"
            value={formData.temperatureCelsius}
            onChange={(e) => onFieldChange('temperatureCelsius', e.target.value)}
          />
        </div>

        <div className="checkup-field">
          <label htmlFor="heightCm" className="checkup-label">
            Height (cm)
          </label>
          <input
            id="heightCm"
            name="heightCm"
            type="number"
            min="40"
            max="250"
            className="checkup-input"
            placeholder="165"
            value={formData.heightCm}
            onChange={(e) => onFieldChange('heightCm', e.target.value)}
          />
        </div>

        <div className="checkup-field">
          <label htmlFor="weightKg" className="checkup-label">
            Weight (kg)
          </label>
          <input
            id="weightKg"
            name="weightKg"
            type="number"
            step="0.1"
            min="2"
            max="300"
            className="checkup-input"
            placeholder="60"
            value={formData.weightKg}
            onChange={(e) => onFieldChange('weightKg', e.target.value)}
          />
        </div>

        <div className="checkup-field">
          <span className="checkup-label">BMI</span>
          <div className="checkup-bmi-display">
            {formData.bmi || 'Auto-calculated'}
          </div>
        </div>

        <div className="checkup-field checkup-field-full">
          <label htmlFor="otherMedicalNeeds" className="checkup-label">
            Additional Notes / Lab Requests
          </label>
          <textarea
            id="otherMedicalNeeds"
            name="otherMedicalNeeds"
            className="checkup-textarea"
            placeholder="Optional notes or requested tests"
            value={formData.otherMedicalNeeds}
            onChange={(e) => onFieldChange('otherMedicalNeeds', e.target.value)}
          />
        </div>
      </div>
    </section>
  );
}
