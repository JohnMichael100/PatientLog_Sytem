import React from 'react';
import './ClinicalSnapshotSection.css';

/**
 * ============================================================================
 * ClinicalSnapshotSection Component (Section 3)
 * ============================================================================
 */
export function ClinicalSnapshotSection({ formData, errors, onFieldChange }) {
  return (
    <section className="clinical-section" aria-labelledby="clinical-heading">
      <div className="clinical-header">
        <h2 id="clinical-heading" className="clinical-title">
          3. Clinical Snapshot
        </h2>
      </div>

      <div className="clinical-block">
        <h3 className="clinical-block-title">Chief Complaint</h3>

        <div className="clinical-grid">
          <div className="clinical-field clinical-field-full">
            <label htmlFor="chiefComplaint" className="clinical-label">
              Reason for Visit <span className="clinical-required">*</span>
            </label>
            <textarea
              id="chiefComplaint"
              name="chiefComplaint"
              className={`clinical-textarea ${errors.chiefComplaint ? 'has-error' : ''}`}
              placeholder="Main symptoms or reason for visit"
              value={formData.chiefComplaint}
              onChange={(e) => onFieldChange('chiefComplaint', e.target.value)}
            />
            {errors.chiefComplaint && (
              <span className="clinical-error-text">{errors.chiefComplaint}</span>
            )}
          </div>

          <div className="clinical-field">
            <label htmlFor="symptomDuration" className="clinical-label">
              Duration
            </label>
            <input
              id="symptomDuration"
              name="symptomDuration"
              type="text"
              className="clinical-input"
              placeholder="e.g., 3 days, 2 weeks"
              value={formData.symptomDuration}
              onChange={(e) => onFieldChange('symptomDuration', e.target.value)}
            />
          </div>

          <div className="clinical-field">
            <label htmlFor="referralDetails" className="clinical-label">
              Referral
            </label>
            <input
              id="referralDetails"
              name="referralDetails"
              type="text"
              className="clinical-input"
              placeholder="Optional"
              value={formData.referralDetails}
              onChange={(e) => onFieldChange('referralDetails', e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="clinical-block">
        <h3 className="clinical-block-title">Allergies &amp; Medications</h3>

        <div className="clinical-grid">
          <div className="clinical-field">
            <label htmlFor="drugAllergies" className="clinical-label">
              Drug Allergies
            </label>
            <input
              id="drugAllergies"
              name="drugAllergies"
              type="text"
              className="clinical-input"
              placeholder="e.g., Penicillin, or None"
              value={formData.drugAllergies}
              onChange={(e) => onFieldChange('drugAllergies', e.target.value)}
            />
          </div>

          <div className="clinical-field">
            <label htmlFor="foodEnvAllergies" className="clinical-label">
              Food / Environmental Allergies
            </label>
            <input
              id="foodEnvAllergies"
              name="foodEnvAllergies"
              type="text"
              className="clinical-input"
              placeholder="e.g., Shellfish, Dust, or None"
              value={formData.foodEnvAllergies}
              onChange={(e) => onFieldChange('foodEnvAllergies', e.target.value)}
            />
          </div>

          <div className="clinical-field clinical-field-full">
            <label htmlFor="allergyReactions" className="clinical-label">
              Allergy Reactions
            </label>
            <input
              id="allergyReactions"
              name="allergyReactions"
              type="text"
              className="clinical-input"
              placeholder="e.g., Rash, hives, swelling"
              value={formData.allergyReactions}
              onChange={(e) => onFieldChange('allergyReactions', e.target.value)}
            />
          </div>

          <div className="clinical-field clinical-field-full">
            <label htmlFor="currentMedications" className="clinical-label">
              Current Medications &amp; Doses
            </label>
            <textarea
              id="currentMedications"
              name="currentMedications"
              className="clinical-textarea"
              placeholder="Prescriptions, OTC, vitamins, supplements"
              value={formData.currentMedications}
              onChange={(e) => onFieldChange('currentMedications', e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="clinical-block">
        <h3 className="clinical-block-title">Medical History</h3>

        <div className="clinical-grid">
          <div className="clinical-field">
            <label htmlFor="chronicConditions" className="clinical-label">
              Chronic Conditions
            </label>
            <textarea
              id="chronicConditions"
              name="chronicConditions"
              className="clinical-textarea"
              placeholder="Hypertension, Diabetes, Asthma, etc."
              value={formData.chronicConditions}
              onChange={(e) => onFieldChange('chronicConditions', e.target.value)}
            />
          </div>

          <div className="clinical-field">
            <label htmlFor="pastSurgeries" className="clinical-label">
              Past Surgeries / Hospitalizations
            </label>
            <textarea
              id="pastSurgeries"
              name="pastSurgeries"
              className="clinical-textarea"
              placeholder="Procedure and year, or None"
              value={formData.pastSurgeries}
              onChange={(e) => onFieldChange('pastSurgeries', e.target.value)}
            />
          </div>

          <div className="clinical-field clinical-field-full">
            <label htmlFor="familyHistory" className="clinical-label">
              Family Medical History
            </label>
            <input
              id="familyHistory"
              name="familyHistory"
              type="text"
              className="clinical-input"
              placeholder="Optional"
              value={formData.familyHistory}
              onChange={(e) => onFieldChange('familyHistory', e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="clinical-block">
        <h3 className="clinical-block-title">Lifestyle &amp; Baseline</h3>

        <div className="clinical-grid">
          <div className="clinical-field">
            <label htmlFor="smokingStatus" className="clinical-label">
              Smoking / Vaping
            </label>
            <select
              id="smokingStatus"
              name="smokingStatus"
              className="clinical-select"
              value={formData.smokingStatus}
              onChange={(e) => onFieldChange('smokingStatus', e.target.value)}
            >
              <option value="Never Smoked">Never Smoked</option>
              <option value="Former Smoker">Former Smoker</option>
              <option value="Occasional Smoker / Vaper">Occasional Smoker / Vaper</option>
              <option value="Daily Smoker / Vaper">Daily Smoker / Vaper</option>
            </select>
          </div>

          <div className="clinical-field">
            <label htmlFor="alcoholUse" className="clinical-label">
              Alcohol Use
            </label>
            <select
              id="alcoholUse"
              name="alcoholUse"
              className="clinical-select"
              value={formData.alcoholUse}
              onChange={(e) => onFieldChange('alcoholUse', e.target.value)}
            >
              <option value="None">None</option>
              <option value="Occasional (Social)">Occasional (Social)</option>
              <option value="Moderate (Weekly)">Moderate (Weekly)</option>
              <option value="Frequent (Daily)">Frequent (Daily)</option>
            </select>
          </div>

          <div className="clinical-field">
            <label htmlFor="pregnancyMenstrualStatus" className="clinical-label">
              Pregnancy / Menstrual Status
            </label>
            <input
              id="pregnancyMenstrualStatus"
              name="pregnancyMenstrualStatus"
              type="text"
              className="clinical-input"
              placeholder="If applicable"
              value={formData.pregnancyMenstrualStatus}
              onChange={(e) => onFieldChange('pregnancyMenstrualStatus', e.target.value)}
            />
          </div>

          <div className="clinical-field">
            <label htmlFor="mobilitySensoryAids" className="clinical-label">
              Mobility / Sensory Aids
            </label>
            <input
              id="mobilitySensoryAids"
              name="mobilitySensoryAids"
              type="text"
              className="clinical-input"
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
