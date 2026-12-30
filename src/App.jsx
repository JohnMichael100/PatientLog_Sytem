import React, { useState, useEffect, useMemo, useRef } from 'react';
import './styles/App.css';

// OOP Model & Services
import { PatientRecord } from './models/PatientRecord';
import { ValidationService } from './services/ValidationService';
import { StorageService } from './services/StorageService';
import { ExcelExportService } from './services/ExcelExportService';

// Shell & Dialog Components
import { LoadingScreen } from './components/LoadingScreen/LoadingScreen';
import { Header } from './components/Header/Header';
import { SidebarNav } from './components/SidebarNav/SidebarNav';
import { FormStepper } from './components/FormStepper/FormStepper';
import { ToastNotification } from './components/ToastNotification/ToastNotification';
import { ConfirmDialog } from './components/ConfirmDialog/ConfirmDialog';
import { PatientChartModal } from './components/PatientChartModal/PatientChartModal';

// Patient Portal Components
import { PatientDashboard } from './components/PatientDashboard/PatientDashboard';
import { IdentitySection } from './components/IdentitySection/IdentitySection';
import { EmergencyCoverageSection } from './components/EmergencyCoverageSection/EmergencyCoverageSection';
import { ClinicalSnapshotSection } from './components/ClinicalSnapshotSection/ClinicalSnapshotSection';
import { CheckupVitalsSection } from './components/CheckupVitalsSection/CheckupVitalsSection';
import { PatientReviewSection } from './components/PatientReviewSection/PatientReviewSection';

// Medical Staff Portal Components
import { StaffDashboard } from './components/StaffDashboard/StaffDashboard';
import { RecordsTable } from './components/RecordsTable/RecordsTable';
import { ExcelReportsSection } from './components/ExcelReportsSection/ExcelReportsSection';

/**
 * ============================================================================
 * App Component (Main System Controller)
 * ============================================================================
 * Separates Patient Portal and Medical Staff Portal with root-mounted
 * PatientChartModal (View with Exit) and ConfirmDialog for all CRUD actions.
 */
export function App() {
  const validationService = useMemo(() => new ValidationService(), []);
  const storageService = useMemo(() => new StorageService(), []);
  const excelService = useMemo(() => new ExcelExportService(), []);

  const [isLoading, setIsLoading] = useState(true);
  const [activePortal, setActivePortal] = useState('patient');
  const [patientTab, setPatientTab] = useState('patient-dashboard');
  const [staffTab, setStaffTab] = useState('staff-dashboard');

  const intakeStepOrder = ['identity', 'emergency', 'clinical', 'checkup', 'patient-review'];

  const [formData, setFormData] = useState(() => new PatientRecord());
  const [errors, setErrors] = useState({});
  const [submittedRecord, setSubmittedRecord] = useState(null);
  const [savedRecords, setSavedRecords] = useState([]);

  // Root-mounted modal states
  const [inspectedPatient, setInspectedPatient] = useState(null);
  const [confirmState, setConfirmState] = useState(null);

  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  useEffect(() => {
    setSavedRecords(storageService.getAllRecords());
  }, [storageService]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  function showToast(message, type = 'success') {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ message, type });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 3200);
  }

  function openConfirm({ title, message, detail, confirmLabel, cancelLabel, variant, onConfirm }) {
    setConfirmState({
      title,
      message,
      detail,
      confirmLabel,
      cancelLabel,
      variant,
      onConfirm
    });
  }

  function handleConfirmAccept() {
    const action = confirmState?.onConfirm;
    setConfirmState(null);
    if (action) action();
  }

  function handleConfirmCancel() {
    setConfirmState(null);
  }

  const isEditingExisting = useMemo(
    () => savedRecords.some((rec) => rec.id === formData.id),
    [savedRecords, formData.id]
  );

  const completionSummary = useMemo(
    () => formData.getCompletionSummary(),
    [formData]
  );

  const sectionErrors = useMemo(
    () => ({
      identity: Boolean(
        errors.fullLegalName ||
          errors.dateOfBirth ||
          errors.sexGender ||
          errors.phoneNumber ||
          errors.emailAddress
      ),
      emergency: Boolean(
        errors.emergencyContactName ||
          errors.emergencyContactPhone ||
          errors.consentToTreat
      ),
      clinical: Boolean(errors.chiefComplaint)
    }),
    [errors]
  );

  function handleSwitchPortal(portalName) {
    setActivePortal(portalName);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleSelectTab(tabId) {
    if (activePortal === 'staff') {
      setStaffTab(tabId);
    } else {
      setPatientTab(tabId);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /**
   * Handles form field changes, including blocking future dates for DOB.
   */
  function handleFieldChange(fieldName, value) {
    if (fieldName === 'dateOfBirth' && value && ValidationService.isFutureDate(value)) {
      setErrors((prev) => ({
        ...prev,
        dateOfBirth: 'Date of birth cannot be a future date.'
      }));
      showToast('Date of birth cannot be in the future.', 'warning');
      return;
    }

    setSubmittedRecord(null);

    setFormData((previousData) => {
      const updated = new PatientRecord({
        ...previousData,
        [fieldName]: value
      });

      if (fieldName === 'dateOfBirth') {
        updated.age = PatientRecord.calculateAgeFromDOB(value);
      }

      if (fieldName === 'heightCm' || fieldName === 'weightKg') {
        updated.bmi = PatientRecord.calculateBMI(updated.heightCm, updated.weightKg);
      }

      return updated;
    });

    if (errors[fieldName]) {
      setErrors((prevErrors) => {
        const nextErrors = { ...prevErrors };
        delete nextErrors[fieldName];
        return nextErrors;
      });
    }
  }

  function handleFillDemoData() {
    const demoPatient = PatientRecord.createDemoRecord();
    setFormData(demoPatient);
    setErrors({});
    setSubmittedRecord(null);
    setActivePortal('patient');
    setPatientTab('identity');
    showToast('Sample patient data loaded.');
  }

  function handleLoadSampleIntoRecords() {
    openConfirm({
      title: 'Add Sample Record',
      message: 'Create a sample patient record in the clinic directory?',
      confirmLabel: 'Add Record',
      onConfirm: () => {
        const demo = PatientRecord.createDemoRecord();
        const updatedList = storageService.saveRecord(demo);
        setSavedRecords(updatedList);
        showToast(`Added sample record for ${demo.fullLegalName}.`);
      }
    });
  }

  function resetFormNow() {
    setFormData(new PatientRecord());
    setErrors({});
    setSubmittedRecord(null);
    setActivePortal('patient');
    setPatientTab('identity');
  }

  function handleRequestResetForm() {
    const hasInput =
      Boolean(formData.fullLegalName.trim()) ||
      Boolean(formData.chiefComplaint.trim()) ||
      Boolean(formData.phoneNumber.trim());

    if (!hasInput) {
      resetFormNow();
      return;
    }

    openConfirm({
      title: 'Clear Current Form',
      message: 'Clear all entered fields and start a blank patient form?',
      detail: formData.fullLegalName
        ? `Current form: ${formData.fullLegalName} (${formData.id})`
        : `Reference ID: ${formData.id}`,
      confirmLabel: 'Clear Form',
      variant: 'danger',
      onConfirm: () => {
        resetFormNow();
        showToast('Form cleared.');
      }
    });
  }

  function validateAndFocusErrors() {
    const result = validationService.validatePatientRecord(formData);
    setErrors(result.errors);

    if (!result.isValid) {
      if (
        result.errors.fullLegalName ||
        result.errors.dateOfBirth ||
        result.errors.sexGender ||
        result.errors.phoneNumber ||
        result.errors.emailAddress
      ) {
        setPatientTab('identity');
      } else if (
        result.errors.emergencyContactName ||
        result.errors.emergencyContactPhone ||
        result.errors.consentToTreat
      ) {
        setPatientTab('emergency');
      } else if (result.errors.chiefComplaint) {
        setPatientTab('clinical');
      }

      showToast('Please complete all required fields.', 'warning');
      return false;
    }

    return true;
  }

  /**
   * Executes Create / Update in StorageService after user confirmation.
   */
  function performSaveRecord({ markSubmitted = false, alsoExport = false } = {}) {
    const recordToSave = new PatientRecord({
      ...formData,
      createdAt: formData.createdAt || PatientRecord.formatGoogleTimestamp(new Date())
    });

    const updatedList = storageService.saveRecord(recordToSave);
    setSavedRecords(updatedList);
    setFormData(recordToSave);

    if (markSubmitted) {
      setSubmittedRecord(recordToSave);
      setPatientTab('patient-review');
    }

    if (alsoExport) {
      excelService
        .exportSingleRecord(recordToSave)
        .then(() => showToast(`Saved and exported ${recordToSave.fullLegalName}.`))
        .catch(() => showToast('Saved record, but Excel export failed.', 'warning'));
    } else {
      showToast(
        isEditingExisting
          ? `Updated record for ${recordToSave.fullLegalName}.`
          : `Saved record for ${recordToSave.fullLegalName}.`
      );
    }
  }

  /**
   * Requests CRUD confirmation before Creating or Updating a patient record.
   */
  function handleRequestSaveRecord({ markSubmitted = false, alsoExport = false } = {}) {
    if (!validateAndFocusErrors()) return;

    const actionWord = isEditingExisting ? 'Update' : 'Save';
    openConfirm({
      title: `${actionWord} Patient Record`,
      message: isEditingExisting
        ? 'Save changes to this existing patient record?'
        : 'Confirm saving this patient intake record to clinic storage?',
      detail: `${formData.fullLegalName} (${formData.id}) • ${formData.visitType}`,
      confirmLabel: alsoExport ? `${actionWord} & Export` : `${actionWord} Record`,
      onConfirm: () => performSaveRecord({ markSubmitted, alsoExport })
    });
  }

  async function handleExportSubmittedCopy(record) {
    try {
      await excelService.exportSingleRecord(record);
      showToast(`Exported ${record.fullLegalName} to Excel.`);
    } catch {
      showToast('Could not generate Excel file.', 'warning');
    }
  }

  /**
   * Requests confirmation before loading a saved record into the editor
   * (to avoid accidentally overwriting unsaved work or mis-editing).
   */
  function handleRequestEditRecord(record) {
    openConfirm({
      title: 'Edit Patient Record',
      message: 'Load this patient record into the intake form for editing?',
      detail: `${record.fullLegalName || 'Unnamed'} (${record.id})`,
      confirmLabel: 'Load for Editing',
      onConfirm: () => {
        setInspectedPatient(null);
        setFormData(new PatientRecord(record));
        setErrors({});
        setSubmittedRecord(null);
        setActivePortal('patient');
        setPatientTab('identity');
        showToast(`Loaded ${record.fullLegalName} for editing.`);
      }
    });
  }

  /**
   * Requests confirmation before Deleting a patient record.
   */
  function handleRequestDeleteRecord(record) {
    openConfirm({
      title: 'Delete Patient Record',
      message: 'Permanently delete this patient record? This action cannot be undone.',
      detail: `${record.fullLegalName || 'Unnamed'} (${record.id})`,
      confirmLabel: 'Delete Record',
      variant: 'danger',
      onConfirm: () => {
        const updatedList = storageService.deleteRecord(record.id);
        setSavedRecords(updatedList);
        if (inspectedPatient && inspectedPatient.id === record.id) {
          setInspectedPatient(null);
        }
        showToast('Patient record deleted.');
      }
    });
  }

  async function handleExportSingleSaved(record) {
    try {
      await excelService.exportSingleRecord(record);
      showToast(`Exported ${record.fullLegalName} to Excel.`);
    } catch {
      showToast('Could not generate Excel file.', 'warning');
    }
  }

  async function handleExportAllSaved() {
    if (savedRecords.length === 0) {
      showToast('No saved records to export.', 'warning');
      return;
    }

    try {
      await excelService.exportMultipleRecords(savedRecords);
      showToast(`Exported ${savedRecords.length} record(s) to Excel.`);
    } catch {
      showToast('Could not generate Excel file.', 'warning');
    }
  }

  const activeTab = activePortal === 'staff' ? staffTab : patientTab;
  const currentStepIndex = intakeStepOrder.indexOf(patientTab);
  const isPatientFormStep =
    activePortal === 'patient' &&
    currentStepIndex >= 0 &&
    patientTab !== 'patient-review';
  const showStepper = activePortal === 'patient' && currentStepIndex >= 0;

  function handlePreviousStep() {
    if (currentStepIndex > 0) {
      setPatientTab(intakeStepOrder[currentStepIndex - 1]);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function handleNextStep() {
    if (currentStepIndex >= 0 && currentStepIndex < intakeStepOrder.length - 1) {
      setPatientTab(intakeStepOrder[currentStepIndex + 1]);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  return (
    <div className="app-shell">
      {isLoading && <LoadingScreen onComplete={() => setIsLoading(false)} />}

      <Header
        activePortal={activePortal}
        onSwitchPortal={handleSwitchPortal}
        onFillDemo={handleFillDemoData}
        onRequestResetForm={handleRequestResetForm}
        onStartWalkIn={handleRequestResetForm}
        onExportAll={handleExportAllSaved}
        totalSavedCount={savedRecords.length}
      />

      <main className="app-workspace">
        <SidebarNav
          activePortal={activePortal}
          activeTab={activeTab}
          onSelectTab={handleSelectTab}
          savedCount={savedRecords.length}
          completionSummary={completionSummary}
          sectionErrors={sectionErrors}
        />

        <div className="app-content-panel">
          {showStepper && (
            <FormStepper
              activeTab={patientTab}
              onSelectTab={setPatientTab}
              completionSummary={completionSummary}
              sectionErrors={sectionErrors}
            />
          )}

          {isPatientFormStep && Object.keys(errors).length > 0 && (
            <div className="app-error-banner" role="alert">
              Please complete all required fields (*) before saving.
            </div>
          )}

          <div className="view-transition" key={`${activePortal}-${activeTab}`}>
            {activePortal === 'patient' && patientTab === 'patient-dashboard' && (
              <PatientDashboard
                formData={formData}
                completionSummary={completionSummary}
                sectionErrors={sectionErrors}
                onNavigateSection={setPatientTab}
                onFillDemo={handleFillDemoData}
              />
            )}

            {activePortal === 'patient' && patientTab === 'identity' && (
              <IdentitySection
                formData={formData}
                errors={errors}
                onFieldChange={handleFieldChange}
              />
            )}

            {activePortal === 'patient' && patientTab === 'emergency' && (
              <EmergencyCoverageSection
                formData={formData}
                errors={errors}
                onFieldChange={handleFieldChange}
              />
            )}

            {activePortal === 'patient' && patientTab === 'clinical' && (
              <ClinicalSnapshotSection
                formData={formData}
                errors={errors}
                onFieldChange={handleFieldChange}
              />
            )}

            {activePortal === 'patient' && patientTab === 'checkup' && (
              <CheckupVitalsSection
                formData={formData}
                onFieldChange={handleFieldChange}
              />
            )}

            {activePortal === 'patient' && patientTab === 'patient-review' && (
              <PatientReviewSection
                formData={formData}
                errors={errors}
                submittedRecord={submittedRecord}
                isEditingExisting={isEditingExisting}
                onEditSection={(tab) => {
                  setSubmittedRecord(null);
                  setPatientTab(tab);
                }}
                onRequestSubmit={() => handleRequestSaveRecord({ markSubmitted: true })}
                onRequestSubmitAndExport={(existing) => {
                  if (existing) {
                    handleExportSubmittedCopy(existing);
                  } else {
                    handleRequestSaveRecord({ markSubmitted: true, alsoExport: true });
                  }
                }}
                onStartNew={resetFormNow}
                onSwitchToStaff={() => {
                  setActivePortal('staff');
                  setStaffTab('staff-records');
                }}
              />
            )}

            {activePortal === 'staff' && staffTab === 'staff-dashboard' && (
              <StaffDashboard
                records={savedRecords}
                onNavigateStaffSection={setStaffTab}
                onInspectPatient={setInspectedPatient}
                onEditRecord={handleRequestEditRecord}
                onExportSingle={handleExportSingleSaved}
                onExportAll={handleExportAllSaved}
                onStartWalkIn={handleRequestResetForm}
                onLoadSampleRecord={handleLoadSampleIntoRecords}
              />
            )}

            {activePortal === 'staff' && staffTab === 'staff-records' && (
              <RecordsTable
                records={savedRecords}
                onInspectPatient={setInspectedPatient}
                onEditRecord={handleRequestEditRecord}
                onDeleteRecord={handleRequestDeleteRecord}
                onExportSingle={handleExportSingleSaved}
                onExportAll={handleExportAllSaved}
                onStartNew={handleRequestResetForm}
              />
            )}

            {activePortal === 'staff' && staffTab === 'staff-reports' && (
              <ExcelReportsSection
                records={savedRecords}
                onExportAll={handleExportAllSaved}
                onExportSingle={handleExportSingleSaved}
                onLoadSampleRecord={handleLoadSampleIntoRecords}
              />
            )}
          </div>

          {isPatientFormStep && (
            <div className="app-form-footer">
              <div className="app-footer-left">
                {currentStepIndex > 0 ? (
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={handlePreviousStep}
                  >
                    Previous
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => setPatientTab('patient-dashboard')}
                  >
                    Dashboard
                  </button>
                )}

                <button
                  type="button"
                  className="btn-primary"
                  onClick={handleNextStep}
                >
                  {patientTab === 'checkup' ? 'Review' : 'Next'}
                </button>
              </div>

              <div className="app-footer-right">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => handleRequestSaveRecord({ markSubmitted: false })}
                >
                  {isEditingExisting ? 'Update' : 'Save'}
                </button>

                <button
                  type="button"
                  className="btn-export"
                  onClick={() =>
                    handleRequestSaveRecord({ markSubmitted: true, alsoExport: true })
                  }
                >
                  Export Excel
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Root-mounted Patient Chart Modal (View feature with Exit button) */}
      <PatientChartModal
        patient={inspectedPatient}
        onClose={() => setInspectedPatient(null)}
        onEdit={handleRequestEditRecord}
        onExport={handleExportSingleSaved}
        onDelete={handleRequestDeleteRecord}
      />

      {/* Root-mounted Confirmation Dialog for all CRUD operations */}
      <ConfirmDialog
        dialog={confirmState}
        onConfirm={handleConfirmAccept}
        onCancel={handleConfirmCancel}
      />

      <ToastNotification toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}

export default App;
