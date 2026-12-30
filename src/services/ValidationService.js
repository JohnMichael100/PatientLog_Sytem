/**
 * ============================================================================
 * ValidationService Class (OOP Service)
 * ============================================================================
 * Handles all form validation rules in one central place, including
 * preventing future dates in Date of Birth.
 */
export class ValidationService {
  /**
   * Returns today's local date formatted as YYYY-MM-DD.
   *
   * @returns {string}
   */
  static getTodayLocalISO() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  /**
   * Returns true if a YYYY-MM-DD date string is strictly after today.
   *
   * @param {string} dateStr
   * @returns {boolean}
   */
  static isFutureDate(dateStr) {
    if (!dateStr || typeof dateStr !== 'string') return false;
    return dateStr > ValidationService.getTodayLocalISO();
  }

  /**
   * Validates a PatientRecord object and returns an object of error messages.
   *
   * @param {Object} record - The patient record data to validate
   * @returns {Object} { isValid: boolean, errors: Object }
   */
  validatePatientRecord(record) {
    const errors = {};

    // --- Identity & Contact Checks ---
    if (!record.fullLegalName || record.fullLegalName.trim() === '') {
      errors.fullLegalName = 'Full legal name is required.';
    }

    if (!record.dateOfBirth || record.dateOfBirth.trim() === '') {
      errors.dateOfBirth = 'Date of birth is required.';
    } else if (ValidationService.isFutureDate(record.dateOfBirth)) {
      errors.dateOfBirth = 'Date of birth cannot be a future date.';
    }

    if (!record.sexGender || record.sexGender.trim() === '') {
      errors.sexGender = 'Please select sex or gender.';
    }

    if (!record.phoneNumber || record.phoneNumber.trim() === '') {
      errors.phoneNumber = 'Phone number is required.';
    }

    if (record.emailAddress && record.emailAddress.trim() !== '') {
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(record.emailAddress.trim())) {
        errors.emailAddress = 'Please enter a valid email address.';
      }
    }

    // --- Emergency & Coverage Checks ---
    if (!record.emergencyContactName || record.emergencyContactName.trim() === '') {
      errors.emergencyContactName = 'Emergency contact name is required.';
    }

    if (!record.emergencyContactPhone || record.emergencyContactPhone.trim() === '') {
      errors.emergencyContactPhone = 'Emergency contact phone is required.';
    }

    if (!record.consentToTreat) {
      errors.consentToTreat = 'Patient consent to treatment is required.';
    }

    // --- Clinical Snapshot Checks ---
    if (!record.chiefComplaint || record.chiefComplaint.trim() === '') {
      errors.chiefComplaint = 'Chief complaint is required.';
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  }
}
