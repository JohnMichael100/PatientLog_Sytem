/**
 * Represents a single patient's complete healthcare intake record.
 * Serves as the single source of truth for field defaults, calculations,
 * form section structure, and Excel row formatting.
 */
export class PatientRecord {
  constructor(data = {}) {
    // Metadata
    this.id = data.id || PatientRecord.generateId();
    this.createdAt = data.createdAt || PatientRecord.formatGoogleTimestamp(new Date());

    // Section 1: Identity & Contact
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

    // Section 2: Emergency & Coverage
    this.emergencyContactName = data.emergencyContactName || '';
    this.emergencyContactRelationship = data.emergencyContactRelationship || '';
    this.emergencyContactPhone = data.emergencyContactPhone || '';
    this.philHealthId = data.philHealthId || '';
    this.hmoProvider = data.hmoProvider || '';
    this.hmoPlanId = data.hmoPlanId || '';
    this.billingPreference = data.billingPreference || 'Self-Pay';
    this.consentToTreat = Boolean(data.consentToTreat);
    this.consentToShareRecords = Boolean(data.consentToShareRecords);

    // Section 3: Medical History
    this.visitType = data.visitType || 'General Check-up';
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
  }

  /**
   * Formats a Date like Google Forms ("M/D/YYYY HH:MM:SS").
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
   * Generates a unique Patient Record ID (e.g., PAT-2027-4821).
   */
  static generateId() {
    const year = new Date().getFullYear();
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    return `PAT-${year}-${randomNum}`;
  }

  /**
   * Calculates age in years from a YYYY-MM-DD date string.
   */
  static calculateAgeFromDOB(dobString) {
    if (!dobString) return '';

    const birthDate = new Date(dobString);
    if (isNaN(birthDate.getTime())) return '';

    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();

    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age -= 1;
    }

    return age < 0 ? '0' : String(age);
  }

  /**
   * Structured sections & questions shared by Review UI, Chart Modal, and Excel export.
   */
  getGoogleFormSections() {
    return [
      {
        id: 'identity',
        sectionNumber: 1,
        title: 'Section 1 of 3: Identity & Contact Details',
        shortTitle: 'Identity & Contact',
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
        title: 'Section 2 of 3: Emergency Contact & Health Coverage',
        shortTitle: 'Emergency & Coverage',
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
        id: 'medical',
        sectionNumber: 3,
        title: 'Section 3 of 3: Medical History',
        shortTitle: 'Medical History',
        questions: [
          { key: 'visitType', label: 'Visit Type', value: this.visitType },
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
      }
    ];
  }

  /**
   * Flattens this record into a Google-Forms-style row for Excel export.
   */
  toExcelRow() {
    return {
      'Timestamp': this.createdAt,
      'Record ID': this.id,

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

      'Emergency Contact Full Name *': this.emergencyContactName,
      'Relationship to Patient': this.emergencyContactRelationship,
      'Emergency Phone Number *': this.emergencyContactPhone,
      'PhilHealth ID Number': this.philHealthId,
      'HMO / Private Plan Provider': this.hmoProvider,
      'HMO / Member ID Number': this.hmoPlanId,
      'Billing / Payment Preference': this.billingPreference,
      'Consent to Medical Evaluation & Treatment *': this.consentToTreat ? 'Yes' : 'No',
      'Billing & Insurance Sharing Consent': this.consentToShareRecords ? 'Yes' : 'No',

      'Visit Type': this.visitType,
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
      'Mobility or Sensory Aids': this.mobilitySensoryAids
    };
  }

  /**
   * Returns a pre-filled sample PatientRecord for quick testing.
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

      visitType: 'General Check-up',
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
      mobilitySensoryAids: 'Prescription eyeglasses'
    });
  }
}
