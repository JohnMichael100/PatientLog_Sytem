/**
 * ============================================================================
 * PatientRecord Class (OOP Data Model)
 * ============================================================================
 * Represents a single patient's complete healthcare intake record.
 * Keeping all fields, default values, calculations, Google-Forms-style
 * section definitions, and Excel formatting inside this class ensures one
 * single source of truth across the UI and Excel export engine.
 */
export class PatientRecord {
  /**
   * Constructor initializes a PatientRecord instance.
   * If 'data' is passed, it copies those values; otherwise it uses clean defaults.
   *
   * @param {Object} data - Optional initial values for the patient record
   */
  constructor(data = {}) {
    // System metadata fields
    this.id = data.id || PatientRecord.generateId();
    this.createdAt = data.createdAt || PatientRecord.formatGoogleTimestamp(new Date());

    // ------------------------------------------------------------------------
    // SECTION 1: Identity & Contact Details
    // ------------------------------------------------------------------------
    this.fullLegalName = data.fullLegalName || '';
    this.dateOfBirth = data.dateOfBirth || '';
    this.age = data.age || '';
    this.sexGender = data.sexGender || '';
    this.preferredPronouns = data.preferredPronouns || '';
    this.phoneNumber = data.phoneNumber || '';
    this.emailAddress = data.emailAddress || '';
    this.residentialAddress = data.residentialAddress || '';
    this.occupation = data.occupation || '';
    this.preferredLanguage = data.preferredLanguage || '';
    this.communicationNeeds = data.communicationNeeds || '';

    // ------------------------------------------------------------------------
    // SECTION 2: Emergency & Coverage
    // ------------------------------------------------------------------------
    this.emergencyContactName = data.emergencyContactName || '';
    this.emergencyContactRelationship = data.emergencyContactRelationship || '';
    this.emergencyContactPhone = data.emergencyContactPhone || '';
    this.philHealthId = data.philHealthId || '';
    this.hmoProvider = data.hmoProvider || '';
    this.hmoPlanId = data.hmoPlanId || '';
    this.billingPreference = data.billingPreference || 'Self-Pay';
    this.consentToTreat = Boolean(data.consentToTreat);
    this.consentToShareRecords = Boolean(data.consentToShareRecords);

    // ------------------------------------------------------------------------
    // SECTION 3: Essential Clinical Snapshot
    // ------------------------------------------------------------------------
    this.chiefComplaint = data.chiefComplaint || '';
    this.symptomDuration = data.symptomDuration || '';
    this.referralDetails = data.referralDetails || '';
    this.drugAllergies = data.drugAllergies || '';
    this.foodEnvAllergies = data.foodEnvAllergies || '';
    this.allergyReactions = data.allergyReactions || '';
    this.currentMedications = data.currentMedications || '';
    this.chronicConditions = data.chronicConditions || '';
    this.pastSurgeries = data.pastSurgeries || '';
    this.familyHistory = data.familyHistory || '';
    this.smokingStatus = data.smokingStatus || 'Never Smoked';
    this.alcoholUse = data.alcoholUse || 'None';
    this.pregnancyMenstrualStatus = data.pregnancyMenstrualStatus || 'Not Applicable';
    this.mobilitySensoryAids = data.mobilitySensoryAids || '';

    // ------------------------------------------------------------------------
    // SECTION 4: Medical Check-up, Vitals & Other Needs
    // ------------------------------------------------------------------------
    this.visitType = data.visitType || 'General Check-up';
    this.bloodPressure = data.bloodPressure || '';
    this.heartRate = data.heartRate || '';
    this.temperatureCelsius = data.temperatureCelsius || '';
    this.heightCm = data.heightCm || '';
    this.weightKg = data.weightKg || '';
    this.bmi = data.bmi || '';
    this.otherMedicalNeeds = data.otherMedicalNeeds || '';
  }

  /**
   * Formats a Date like Google Forms ("M/D/YYYY HH:MM:SS").
   *
   * @param {Date} dateObj
   * @returns {string}
   */
  static formatGoogleTimestamp(dateObj = new Date()) {
    const month = dateObj.getMonth() + 1;
    const day = dateObj.getDate();
    const year = dateObj.getFullYear();
    const hours = String(dateObj.getHours()).padStart(2, '0');
    const minutes = String(dateObj.getMinutes()).padStart(2, '0');
    const seconds = String(dateObj.getSeconds()).padStart(2, '0');
    return `${month}/${day}/${year} ${hours}:${minutes}:${seconds}`;
  }

  /**
   * Generates a simple, unique Patient Record ID (e.g., PAT-2026-4821).
   *
   * @returns {string} Unique patient record ID
   */
  static generateId() {
    const year = new Date().getFullYear();
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    return `PAT-${year}-${randomNum}`;
  }

  /**
   * Calculates age in years based on a YYYY-MM-DD date of birth string.
   *
   * @param {string} dobString - Date of birth in YYYY-MM-DD format
   * @returns {string} Calculated age as a string, or empty string if invalid
   */
  static calculateAgeFromDOB(dobString) {
    if (!dobString) {
      return '';
    }

    const birthDate = new Date(dobString);
    const today = new Date();

    if (isNaN(birthDate.getTime())) {
      return '';
    }

    let calculatedAge = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();

    if (
      monthDiff < 0 ||
      (monthDiff === 0 && today.getDate() < birthDate.getDate())
    ) {
      calculatedAge -= 1;
    }

    if (calculatedAge < 0) {
      return '0';
    }

    return String(calculatedAge);
  }

  /**
   * Calculates Body Mass Index (BMI) from height (cm) and weight (kg).
   *
   * @param {string|number} heightCm - Height in centimeters
   * @param {string|number} weightKg - Weight in kilograms
   * @returns {string} Formatted BMI value with category, or empty string
   */
  static calculateBMI(heightCm, weightKg) {
    const height = parseFloat(heightCm);
    const weight = parseFloat(weightKg);

    if (!height || !weight || height <= 0 || weight <= 0) {
      return '';
    }

    const heightMeters = height / 100;
    const bmiValue = weight / (heightMeters * heightMeters);
    const roundedBmi = bmiValue.toFixed(1);

    let category = 'Normal';
    if (bmiValue < 18.5) {
      category = 'Underweight';
    } else if (bmiValue >= 25 && bmiValue < 30) {
      category = 'Overweight';
    } else if (bmiValue >= 30) {
      category = 'Obese';
    }

    return `${roundedBmi} (${category})`;
  }

  /**
   * Returns true if the patient has any reported drug/food/environmental allergy.
   */
  hasAllergyAlert() {
    const check = (val) => {
      if (!val) return false;
      const cleaned = String(val).trim().toLowerCase();
      return cleaned !== '' && cleaned !== 'none' && cleaned !== 'n/a' && cleaned !== 'nil';
    };
    return check(this.drugAllergies) || check(this.foodEnvAllergies);
  }

  /**
   * Returns true if at least one core vital sign has been recorded.
   */
  hasVitalsRecorded() {
    return Boolean(
      (this.bloodPressure && this.bloodPressure.trim()) ||
        (this.heartRate && String(this.heartRate).trim()) ||
        (this.temperatureCelsius && String(this.temperatureCelsius).trim())
    );
  }

  /**
   * Computes section-by-section completion status for Patient Dashboard & Sidebar.
   */
  getCompletionSummary() {
    const isFilled = (val) => Boolean(val && String(val).trim() !== '');

    const identityRequired = [
      isFilled(this.fullLegalName),
      isFilled(this.dateOfBirth),
      isFilled(this.sexGender),
      isFilled(this.phoneNumber)
    ];
    const identityDone = identityRequired.every(Boolean);

    const emergencyRequired = [
      isFilled(this.emergencyContactName),
      isFilled(this.emergencyContactPhone),
      Boolean(this.consentToTreat)
    ];
    const emergencyDone = emergencyRequired.every(Boolean);

    const clinicalRequired = [isFilled(this.chiefComplaint)];
    const clinicalDone = clinicalRequired.every(Boolean);

    const checkupFilledCount = [
      isFilled(this.bloodPressure),
      isFilled(this.heartRate),
      isFilled(this.temperatureCelsius),
      isFilled(this.heightCm),
      isFilled(this.weightKg),
      isFilled(this.otherMedicalNeeds)
    ].filter(Boolean).length;
    const checkupDone = checkupFilledCount >= 1;

    const totalRequired = identityRequired.length + emergencyRequired.length + clinicalRequired.length;
    const filledRequired =
      identityRequired.filter(Boolean).length +
      emergencyRequired.filter(Boolean).length +
      clinicalRequired.filter(Boolean).length;

    // Weight required fields as 85% and checkup/vitals as 15%
    const requiredScore = (filledRequired / totalRequired) * 85;
    const checkupScore = checkupDone ? 15 : 0;
    const overallPercent = Math.round(requiredScore + checkupScore);

    return {
      overallPercent,
      readyToSubmit: identityDone && emergencyDone && clinicalDone,
      sections: {
        identity: {
          isComplete: identityDone,
          filledCount: identityRequired.filter(Boolean).length,
          totalRequired: identityRequired.length
        },
        emergency: {
          isComplete: emergencyDone,
          filledCount: emergencyRequired.filter(Boolean).length,
          totalRequired: emergencyRequired.length
        },
        clinical: {
          isComplete: clinicalDone,
          filledCount: clinicalRequired.filter(Boolean).length,
          totalRequired: clinicalRequired.length
        },
        checkup: {
          isComplete: checkupDone,
          filledCount: checkupFilledCount,
          totalRequired: 0
        }
      }
    };
  }

  /**
   * Returns structured Google-Forms-style sections & question/response items.
   * Shared by the Review UI, Staff Detail Modal, and ExcelExportService.
   */
  getGoogleFormSections() {
    return [
      {
        id: 'identity',
        sectionNumber: 1,
        title: 'Section 1 of 4: Identity & Contact Details',
        shortTitle: 'Identity & Contact',
        accentHex: '1D6FE2',
        softFillHex: 'EBF3FE',
        questions: [
          { key: 'fullLegalName', label: 'Full Legal Name *', value: this.fullLegalName, required: true },
          { key: 'dateOfBirth', label: 'Date of Birth *', value: this.dateOfBirth, required: true },
          { key: 'age', label: 'Age (Years)', value: this.age ? `${this.age} yrs` : '' },
          { key: 'sexGender', label: 'Sex / Gender *', value: this.sexGender, required: true },
          { key: 'preferredPronouns', label: 'Preferred Pronouns', value: this.preferredPronouns },
          { key: 'phoneNumber', label: 'Phone Number *', value: this.phoneNumber, required: true },
          { key: 'emailAddress', label: 'Email Address', value: this.emailAddress },
          { key: 'residentialAddress', label: 'Current Residential Address', value: this.residentialAddress, multiline: true },
          { key: 'occupation', label: 'Occupation', value: this.occupation },
          { key: 'preferredLanguage', label: 'Preferred Language', value: this.preferredLanguage },
          { key: 'communicationNeeds', label: 'Special Communication Needs', value: this.communicationNeeds }
        ]
      },
      {
        id: 'emergency',
        sectionNumber: 2,
        title: 'Section 2 of 4: Emergency Contact & Health Coverage',
        shortTitle: 'Emergency & Coverage',
        accentHex: '8B1A1A',
        softFillHex: 'FDF2F2',
        questions: [
          { key: 'emergencyContactName', label: 'Emergency Contact Full Name *', value: this.emergencyContactName, required: true },
          { key: 'emergencyContactRelationship', label: 'Relationship to Patient', value: this.emergencyContactRelationship },
          { key: 'emergencyContactPhone', label: 'Emergency Phone Number *', value: this.emergencyContactPhone, required: true },
          { key: 'philHealthId', label: 'PhilHealth ID Number', value: this.philHealthId },
          { key: 'hmoProvider', label: 'HMO / Private Plan Provider', value: this.hmoProvider },
          { key: 'hmoPlanId', label: 'HMO / Member ID Number', value: this.hmoPlanId },
          { key: 'billingPreference', label: 'Billing / Payment Preference', value: this.billingPreference },
          {
            key: 'consentToTreat',
            label: 'Consent to Medical Evaluation & Treatment *',
            value: this.consentToTreat ? '☑ Yes — Confirmed' : '☐ No',
            isCheckbox: true,
            checked: this.consentToTreat,
            required: true
          },
          {
            key: 'consentToShareRecords',
            label: 'Billing & Insurance Sharing Consent',
            value: this.consentToShareRecords ? '☑ Yes — Authorized' : '☐ No',
            isCheckbox: true,
            checked: this.consentToShareRecords
          }
        ]
      },
      {
        id: 'clinical',
        sectionNumber: 3,
        title: 'Section 3 of 4: Essential Clinical Snapshot',
        shortTitle: 'Clinical Snapshot',
        accentHex: '0F3B75',
        softFillHex: 'EDF4FC',
        questions: [
          { key: 'chiefComplaint', label: "What's bothering you today? (Chief Complaint) *", value: this.chiefComplaint, required: true, multiline: true },
          { key: 'symptomDuration', label: 'How long has it lasted?', value: this.symptomDuration },
          { key: 'referralDetails', label: 'Referral Details', value: this.referralDetails },
          { key: 'drugAllergies', label: 'Drug / Medication Allergies', value: this.drugAllergies, isAllergy: true },
          { key: 'foodEnvAllergies', label: 'Food, Latex, or Environmental Allergies', value: this.foodEnvAllergies, isAllergy: true },
          { key: 'allergyReactions', label: 'Allergy Reactions (Exposure Symptoms)', value: this.allergyReactions, isAllergy: true },
          { key: 'currentMedications', label: 'Current Medications & Doses', value: this.currentMedications, multiline: true },
          { key: 'chronicConditions', label: 'Chronic Conditions', value: this.chronicConditions, multiline: true },
          { key: 'pastSurgeries', label: 'Past Surgeries / Hospitalizations', value: this.pastSurgeries, multiline: true },
          { key: 'familyHistory', label: 'Key Family Medical History', value: this.familyHistory },
          { key: 'smokingStatus', label: 'Smoking / Vaping Status', value: this.smokingStatus },
          { key: 'alcoholUse', label: 'Alcohol Use', value: this.alcoholUse },
          { key: 'pregnancyMenstrualStatus', label: 'Pregnancy / Menstrual Status', value: this.pregnancyMenstrualStatus },
          { key: 'mobilitySensoryAids', label: 'Mobility or Sensory Aids', value: this.mobilitySensoryAids }
        ]
      },
      {
        id: 'checkup',
        sectionNumber: 4,
        title: 'Section 4 of 4: Medical Check-up, Vitals & Other Needs',
        shortTitle: 'Check-up & Vitals',
        accentHex: '0E7490',
        softFillHex: 'ECFEFF',
        questions: [
          { key: 'visitType', label: 'Type of Medical Check-up / Visit', value: this.visitType },
          { key: 'bloodPressure', label: 'Blood Pressure (mmHg)', value: this.bloodPressure },
          { key: 'heartRate', label: 'Heart Rate (bpm)', value: this.heartRate },
          { key: 'temperatureCelsius', label: 'Temperature (°C)', value: this.temperatureCelsius },
          { key: 'heightCm', label: 'Height (cm)', value: this.heightCm },
          { key: 'weightKg', label: 'Weight (kg)', value: this.weightKg },
          { key: 'bmi', label: 'Calculated BMI', value: this.bmi },
          { key: 'otherMedicalNeeds', label: 'Other Medical Needs, Lab Requests, or Notes', value: this.otherMedicalNeeds, multiline: true }
        ]
      }
    ];
  }

  /**
   * Converts this PatientRecord instance into a Google-Forms-style flat row
   * object starting with Timestamp (just like Google Forms Sheets).
   *
   * @returns {Object} Flat object ready for Excel spreadsheet export
   */
  toExcelRow() {
    return {
      'Timestamp': this.createdAt,
      'Record ID': this.id,

      // Identity & Contact
      'Full Legal Name *': this.fullLegalName,
      'Date of Birth *': this.dateOfBirth,
      'Age': this.age,
      'Sex / Gender *': this.sexGender,
      'Preferred Pronouns': this.preferredPronouns,
      'Phone Number *': this.phoneNumber,
      'Email Address': this.emailAddress,
      'Current Residential Address': this.residentialAddress,
      'Occupation': this.occupation,
      'Preferred Language': this.preferredLanguage,
      'Special Communication Needs': this.communicationNeeds,

      // Emergency & Coverage
      'Emergency Contact Full Name *': this.emergencyContactName,
      'Relationship to Patient': this.emergencyContactRelationship,
      'Emergency Phone Number *': this.emergencyContactPhone,
      'PhilHealth ID Number': this.philHealthId,
      'HMO / Private Plan Provider': this.hmoProvider,
      'HMO / Member ID Number': this.hmoPlanId,
      'Billing / Payment Preference': this.billingPreference,
      'Consent to Medical Evaluation & Treatment *': this.consentToTreat ? 'Yes' : 'No',
      'Billing & Insurance Sharing Consent': this.consentToShareRecords ? 'Yes' : 'No',

      // Clinical Snapshot
      "What's bothering you today? (Chief Complaint) *": this.chiefComplaint,
      'How long has it lasted?': this.symptomDuration,
      'Referral Details': this.referralDetails,
      'Drug / Medication Allergies': this.drugAllergies,
      'Food, Latex, or Environmental Allergies': this.foodEnvAllergies,
      'Allergy Reactions': this.allergyReactions,
      'Current Medications & Doses': this.currentMedications,
      'Chronic Conditions': this.chronicConditions,
      'Past Surgeries / Hospitalizations': this.pastSurgeries,
      'Key Family Medical History': this.familyHistory,
      'Smoking / Vaping Status': this.smokingStatus,
      'Alcohol Use': this.alcoholUse,
      'Pregnancy / Menstrual Status': this.pregnancyMenstrualStatus,
      'Mobility or Sensory Aids': this.mobilitySensoryAids,

      // Check-up & Vitals
      'Type of Medical Check-up / Visit': this.visitType,
      'Blood Pressure (mmHg)': this.bloodPressure,
      'Heart Rate (bpm)': this.heartRate,
      'Temperature (°C)': this.temperatureCelsius,
      'Height (cm)': this.heightCm,
      'Weight (kg)': this.weightKg,
      'Calculated BMI': this.bmi,
      'Other Medical Needs / Notes': this.otherMedicalNeeds
    };
  }

  /**
   * Returns a pre-filled sample PatientRecord so developers or users
   * can quickly test the form and Google-Form-style Excel export right away.
   *
   * @returns {PatientRecord} Populated sample patient record
   */
  static createDemoRecord() {
    return new PatientRecord({
      fullLegalName: 'Maria Clara Santos',
      dateOfBirth: '1998-05-14',
      age: PatientRecord.calculateAgeFromDOB('1998-05-14'),
      sexGender: 'Female',
      preferredPronouns: 'She / Her',
      phoneNumber: '+63 917 555 0148',
      emailAddress: 'maria.santos@example.com',
      residentialAddress: '123 Osmeña Blvd, Cebu City, 6000 Cebu',
      occupation: 'Software Designer',
      preferredLanguage: 'English / Cebuano',
      communicationNeeds: 'None',

      emergencyContactName: 'Juan Santos',
      emergencyContactRelationship: 'Brother',
      emergencyContactPhone: '+63 918 555 0199',
      philHealthId: '12-025123456-7',
      hmoProvider: 'Maxicare',
      hmoPlanId: 'MAX-8892104',
      billingPreference: 'HMO + PhilHealth',
      consentToTreat: true,
      consentToShareRecords: true,

      chiefComplaint: 'Mild recurring headaches and eye strain after computer work',
      symptomDuration: '2 weeks',
      referralDetails: 'Self-referred for annual wellness check',
      drugAllergies: 'Penicillin',
      foodEnvAllergies: 'Shellfish, Dust mites',
      allergyReactions: 'Skin rash and mild hives',
      currentMedications: 'Vitamin C 500mg once daily, Paracetamol 500mg as needed',
      chronicConditions: 'Mild asthma (childhood)',
      pastSurgeries: 'Appendectomy (2018)',
      familyHistory: 'Father: Hypertension; Mother: Type 2 Diabetes',
      smokingStatus: 'Never Smoked',
      alcoholUse: 'Occasional (Social)',
      pregnancyMenstrualStatus: 'Not Pregnant / Regular Cycle',
      mobilitySensoryAids: 'Prescription eyeglasses',

      visitType: 'General Check-up',
      bloodPressure: '118/76',
      heartRate: '72',
      temperatureCelsius: '36.6',
      heightCm: '162',
      weightKg: '56',
      bmi: PatientRecord.calculateBMI('162', '56'),
      otherMedicalNeeds: 'Requesting routine CBC and blood sugar lab clearance'
    });
  }
}
