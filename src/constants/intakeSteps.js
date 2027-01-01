export const PATIENT_STEP_IDS = [
  'identity',
  'emergency',
  'medical',
  'patient-review'
];

export const PATIENT_INTAKE_STEPS = [
  {
    id: 'identity',
    num: 1,
    shortTitle: 'Identity',
    title: '1. Identity & Contact',
    navLabel: '1. Identity & Contact'
  },
  {
    id: 'emergency',
    num: 2,
    shortTitle: 'Emergency',
    title: '2. Emergency & Coverage',
    navLabel: '2. Emergency & Coverage'
  },
  {
    id: 'medical',
    num: 3,
    shortTitle: 'Medical History',
    title: '3. Medical History',
    navLabel: '3. Medical History'
  },
  {
    id: 'patient-review',
    num: 4,
    shortTitle: 'Review',
    title: '4. Review & Submit',
    navLabel: '4. Review & Submit'
  }
];

export const STAFF_NAV_ITEMS = [
  { id: 'staff-records', label: 'Patient Records', showCount: true }
];
