const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_CHARS_PATTERN = /^[+]?[\d\s()-]+$/;

const isFilled = (value) => Boolean(value && String(value).trim() !== '');

/**
 * Central validation and step-progression rules for the patient intake form.
 */
export class ValidationService {
  static STEP_FIELDS = {
    identity: ['fullLegalName', 'dateOfBirth', 'sexGender', 'phoneNumber', 'emailAddress'],
    emergency: ['emergencyContactName', 'emergencyContactPhone', 'consentToTreat'],
    medical: ['chiefComplaint']
  };

  /**
   * Returns today's local date formatted as YYYY-MM-DD.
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
   */
  static isFutureDate(dateStr) {
    if (!dateStr || typeof dateStr !== 'string') return false;
    return dateStr > ValidationService.getTodayLocalISO();
  }

  /**
   * Returns true if a non-empty phone string contains letters or invalid symbols.
   */
  static hasInvalidPhoneChars(phoneStr) {
    if (!isFilled(phoneStr)) return false;
    return !PHONE_CHARS_PATTERN.test(String(phoneStr).trim());
  }

  /**
   * Validates a phone number string and returns an error message or null if valid.
   */
  static getPhoneError(phoneStr, requiredMessage) {
    if (!isFilled(phoneStr)) {
      return requiredMessage;
    }

    const trimmed = String(phoneStr).trim();
    if (!PHONE_CHARS_PATTERN.test(trimmed)) {
      return 'Phone number must contain numbers only.';
    }

    const digitsOnly = trimmed.replace(/\D/g, '');
    if (digitsOnly.length < 7 || digitsOnly.length > 15) {
      return 'Please enter a valid phone number (7–15 digits).';
    }

    return null;
  }

  /**
   * Validates a single intake step and returns { isValid, errors }.
   */
  validateStep(stepId, record) {
    const errors = {};

    if (stepId === 'identity') {
      if (!isFilled(record.fullLegalName)) {
        errors.fullLegalName = 'Full legal name is required.';
      }

      if (!isFilled(record.dateOfBirth)) {
        errors.dateOfBirth = 'Date of birth is required.';
      } else if (ValidationService.isFutureDate(record.dateOfBirth)) {
        errors.dateOfBirth = 'Date of birth cannot be a future date.';
      }

      if (!isFilled(record.sexGender)) {
        errors.sexGender = 'Please select sex or gender.';
      }

      const phoneErr = ValidationService.getPhoneError(
        record.phoneNumber,
        'Phone number is required.'
      );
      if (phoneErr) {
        errors.phoneNumber = phoneErr;
      }

      if (isFilled(record.emailAddress) && !EMAIL_PATTERN.test(record.emailAddress.trim())) {
        errors.emailAddress = 'Please enter a valid email address.';
      }
    }

    if (stepId === 'emergency') {
      if (!isFilled(record.emergencyContactName)) {
        errors.emergencyContactName = 'Emergency contact name is required.';
      }

      const emergencyPhoneErr = ValidationService.getPhoneError(
        record.emergencyContactPhone,
        'Emergency contact phone is required.'
      );
      if (emergencyPhoneErr) {
        errors.emergencyContactPhone = emergencyPhoneErr;
      }

      if (!record.consentToTreat) {
        errors.consentToTreat = 'Patient consent to treatment is required.';
      }
    }

    if (stepId === 'medical') {
      if (!isFilled(record.chiefComplaint)) {
        errors.chiefComplaint = 'Reason for visit is required.';
      }
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  }

  /**
   * Validates all required steps across a PatientRecord.
   */
  validatePatientRecord(record) {
    const errors = {
      ...this.validateStep('identity', record).errors,
      ...this.validateStep('emergency', record).errors,
      ...this.validateStep('medical', record).errors
    };

    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  }

  /**
   * Computes sequential lock states, per-section completion counts,
   * overall progress %, and whether the full form is ready to submit / export.
   */
  getFormProgress(record) {
    const identityValid = this.validateStep('identity', record).isValid;
    const emergencyValid = this.validateStep('emergency', record).isValid;
    const medicalValid = this.validateStep('medical', record).isValid;

    const identityFilled = [
      isFilled(record.fullLegalName),
      isFilled(record.dateOfBirth) && !ValidationService.isFutureDate(record.dateOfBirth),
      isFilled(record.sexGender),
      ValidationService.getPhoneError(record.phoneNumber, 'required') === null
    ].filter(Boolean).length;

    const emergencyFilled = [
      isFilled(record.emergencyContactName),
      ValidationService.getPhoneError(record.emergencyContactPhone, 'required') === null,
      Boolean(record.consentToTreat)
    ].filter(Boolean).length;

    const medicalFilled = isFilled(record.chiefComplaint) ? 1 : 0;

    const emergencyUnlocked = identityValid;
    const medicalUnlocked = emergencyUnlocked && emergencyValid;
    const reviewUnlocked = medicalUnlocked && medicalValid;

    const totalRequired = 8; // 4 identity + 3 emergency + 1 medical
    const filledRequired = identityFilled + emergencyFilled + medicalFilled;
    const overallPercent = Math.round((filledRequired / totalRequired) * 100);

    let nextIncompleteStep = 'identity';
    if (!identityValid) {
      nextIncompleteStep = 'identity';
    } else if (!emergencyValid) {
      nextIncompleteStep = 'emergency';
    } else if (!medicalValid) {
      nextIncompleteStep = 'medical';
    } else {
      nextIncompleteStep = 'patient-review';
    }

    return {
      overallPercent,
      canFinishForm: reviewUnlocked,
      nextIncompleteStep,
      unlockedSteps: {
        'patient-dashboard': true,
        identity: true,
        emergency: emergencyUnlocked,
        medical: medicalUnlocked,
        'patient-review': reviewUnlocked
      },
      sections: {
        identity: {
          isComplete: identityValid,
          isUnlocked: true,
          filledCount: identityFilled,
          totalRequired: 4
        },
        emergency: {
          isComplete: emergencyUnlocked && emergencyValid,
          isUnlocked: emergencyUnlocked,
          filledCount: emergencyFilled,
          totalRequired: 3
        },
        medical: {
          isComplete: medicalUnlocked && medicalValid,
          isUnlocked: medicalUnlocked,
          filledCount: medicalFilled,
          totalRequired: 1
        }
      }
    };
  }
}
