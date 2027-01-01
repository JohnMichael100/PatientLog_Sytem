import React from 'react';
import '../../styles/form-sections.css';

export function MedicalHistorySection({ formData, errors, onFieldChange }) {
  return (
    <section className="form-section" aria-labelledby="medical-heading">
      <div className="form-section-header">
        <h2 id="medical-heading" className="form-section-title">
          3. Medical History
        </h2>
      </div>

      <div className="form-group-card">
        <h3 className="form-group-title">Visit Details</h3>

        <div className="form-grid">
          <div className="form-field form-field-full">
            <label htmlFor="visitType" className="form-label">
              Visit Type
            </label>
            <select
              id="visitType"
              name="visitType"
              className="form-select"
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

          <div className="form-field form-field-full">
            <label htmlFor="chiefComplaint" className="form-label">
              Reason for Visit <span className="form-required">*</span>
            </label>
            <textarea
              id="chiefComplaint"
              name="chiefComplaint"
              className={`form-textarea ${errors.chiefComplaint ? 'has-error' : ''}`}
              placeholder="Main symptoms or reason for visit"
              value={formData.chiefComplaint}
              onChange={(e) => onFieldChange('chiefComplaint', e.target.value)}
            />
            {errors.chiefComplaint && (
              <span className="form-error-text">{errors.chiefComplaint}</span>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="symptomDuration" className="form-label">
              Duration
            </label>
            <input
              id="symptomDuration"
              name="symptomDuration"
              type="text"
              className="form-input"
              placeholder="e.g., 3 days, 2 weeks"
              value={formData.symptomDuration}
              onChange={(e) => onFieldChange('symptomDuration', e.target.value)}
            />
          </div>

          <div className="form-field">
            <label htmlFor="referralDetails" className="form-label">
              Referral
            </label>
            <input
              id="referralDetails"
              name="referralDetails"
              type="text"
              className="form-input"
              placeholder="Optional"
              value={formData.referralDetails}
              onChange={(e) => onFieldChange('referralDetails', e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="form-group-card">
        <h3 className="form-group-title">Allergies &amp; Medications</h3>

        <div className="form-grid">
          <div className="form-field">
            <label htmlFor="drugAllergies" className="form-label">
              Drug Allergies
            </label>
            <input
              id="drugAllergies"
              name="drugAllergies"
              type="text"
              className="form-input"
              placeholder="e.g., Penicillin, or None"
              value={formData.drugAllergies}
              onChange={(e) => onFieldChange('drugAllergies', e.target.value)}
            />
          </div>

          <div className="form-field">
            <label htmlFor="foodEnvAllergies" className="form-label">
              Food / Environmental Allergies
            </label>
            <input
              id="foodEnvAllergies"
              name="foodEnvAllergies"
              type="text"
              className="form-input"
              placeholder="e.g., Shellfish, Dust, or None"
              value={formData.foodEnvAllergies}
              onChange={(e) => onFieldChange('foodEnvAllergies', e.target.value)}
            />
          </div>

          <div className="form-field form-field-full">
            <label htmlFor="allergyReactions" className="form-label">
              Allergy Reactions
            </label>
            <input
              id="allergyReactions"
              name="allergyReactions"
              type="text"
              className="form-input"
              placeholder="e.g., Rash, hives, swelling"
              value={formData.allergyReactions}
              onChange={(e) => onFieldChange('allergyReactions', e.target.value)}
            />
          </div>

          <div className="form-field form-field-full">
            <label htmlFor="currentMedications" className="form-label">
              Current Medications &amp; Doses
            </label>
            <textarea
              id="currentMedications"
              name="currentMedications"
              className="form-textarea"
              placeholder="Prescriptions, OTC, vitamins, supplements"
              value={formData.currentMedications}
              onChange={(e) => onFieldChange('currentMedications', e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="form-group-card">
        <h3 className="form-group-title">Health Background</h3>

        <div className="form-grid">
          <div className="form-field">
            <label htmlFor="chronicConditions" className="form-label">
              Chronic Conditions
            </label>
            <textarea
              id="chronicConditions"
              name="chronicConditions"
              className="form-textarea"
              placeholder="Hypertension, Diabetes, Asthma, etc."
              value={formData.chronicConditions}
              onChange={(e) => onFieldChange('chronicConditions', e.target.value)}
            />
          </div>

          <div className="form-field">
            <label htmlFor="pastSurgeries" className="form-label">
              Past Surgeries / Hospitalizations
            </label>
            <textarea
              id="pastSurgeries"
              name="pastSurgeries"
              className="form-textarea"
              placeholder="Procedure and year, or None"
              value={formData.pastSurgeries}
              onChange={(e) => onFieldChange('pastSurgeries', e.target.value)}
            />
          </div>

          <div className="form-field form-field-full">
            <label htmlFor="familyHistory" className="form-label">
              Family Medical History
            </label>
            <input
              id="familyHistory"
              name="familyHistory"
              type="text"
              className="form-input"
              placeholder="Optional"
              value={formData.familyHistory}
              onChange={(e) => onFieldChange('familyHistory', e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="form-group-card">
        <h3 className="form-group-title">Lifestyle &amp; Baseline</h3>

        <div className="form-grid">
          <div className="form-field">
            <label htmlFor="smokingStatus" className="form-label">
              Smoking / Vaping
            </label>
            <select
              id="smokingStatus"
              name="smokingStatus"
              className="form-select"
              value={formData.smokingStatus}
              onChange={(e) => onFieldChange('smokingStatus', e.target.value)}
            >
              <option value="Never Smoked">Never Smoked</option>
              <option value="Former Smoker">Former Smoker</option>
              <option value="Occasional Smoker / Vaper">Occasional Smoker / Vaper</option>
              <option value="Daily Smoker / Vaper">Daily Smoker / Vaper</option>
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="alcoholUse" className="form-label">
              Alcohol Use
            </label>
            <select
              id="alcoholUse"
              name="alcoholUse"
              className="form-select"
              value={formData.alcoholUse}
              onChange={(e) => onFieldChange('alcoholUse', e.target.value)}
            >
              <option value="None">None</option>
              <option value="Occasional (Social)">Occasional (Social)</option>
              <option value="Moderate (Weekly)">Moderate (Weekly)</option>
              <option value="Frequent (Daily)">Frequent (Daily)</option>
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="pregnancyMenstrualStatus" className="form-label">
              Pregnancy / Menstrual Status
            </label>
            <input
              id="pregnancyMenstrualStatus"
              name="pregnancyMenstrualStatus"
              type="text"
              className="form-input"
              placeholder="If applicable"
              value={formData.pregnancyMenstrualStatus}
              onChange={(e) => onFieldChange('pregnancyMenstrualStatus', e.target.value)}
            />
          </div>

          <div className="form-field">
            <label htmlFor="mobilitySensoryAids" className="form-label">
              Mobility / Sensory Aids
            </label>
            <input
              id="mobilitySensoryAids"
              name="mobilitySensoryAids"
              type="text"
              className="form-input"
              placeholder="Eyeglasses, hearing aid, etc."
              value={formData.mobilitySensoryAids}
              onChange={(e) => onFieldChange('mobilitySensoryAids', e.target.value)}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
