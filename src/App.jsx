import React, { useState, useEffect, useMemo, useRef } from 'react';
import './styles/App.css';

import { PATIENT_STEP_IDS } from './constants/intakeSteps';
import { PatientRecord } from './models/PatientRecord';
import { ValidationService } from './services/ValidationService';
import { StorageService } from './services/StorageService';
import { ExcelExportService } from './services/ExcelExportService';

import { LoadingScreen } from './components/LoadingScreen/LoadingScreen';
import { Header } from './components/Header/Header';
import { SidebarNav } from './components/SidebarNav/SidebarNav';
import { FormStepper } from './components/FormStepper/FormStepper';
import { ToastNotification } from './components/ToastNotification/ToastNotification';
import { ConfirmDialog } from './components/ConfirmDialog/ConfirmDialog';
import { PatientChartModal } from './components/PatientChartModal/PatientChartModal';

import { PatientDashboard } from './components/PatientDashboard/PatientDashboard';
import { IdentitySection } from './components/IdentitySection/IdentitySection';
import { EmergencyCoverageSection } from './components/EmergencyCoverageSection/EmergencyCoverageSection';
import { MedicalHistorySection } from './components/MedicalHistorySection/MedicalHistorySection';
import { PatientReviewSection } from './components/PatientReviewSection/PatientReviewSection';

import { RecordsTable } from './components/RecordsTable/RecordsTable';

export function App() {
  const validationService = useMemo(() => new ValidationService(), []);
  const storageService = useMemo(() => new StorageService(), []);
  const excelService = useMemo(() => new ExcelExportService(), []);

  const [isLoading, setIsLoading] = useState(true);
  const [activePortal, setActivePortal] = useState('patient');
  const [patientTab, setPatientTab] = useState('patient-dashboard');

  const [formData, setFormData] = useState(() => new PatientRecord());
  const [errors, setErrors] = useState({});
  const [submittedRecord, setSubmittedRecord] = useState(null);
  const [savedRecords, setSavedRecords] = useState([]);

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
    toastTimerRef.current = setTimeout(() => setToast(null), 3200);
  }

  function openConfirm(config) {
    setConfirmState(config);
  }

  function handleConfirmAccept() {
    const action = confirmState?.onConfirm;
    setConfirmState(null);
    if (action) action();
  }

  const isEditingExisting = useMemo(
    () => savedRecords.some((rec) => rec.id === formData.id),
    [savedRecords, formData.id]
  );

  const formProgress = useMemo(
    () => validationService.getFormProgress(formData),
    [validationService, formData]
  );

  const sectionErrors = useMemo(() => {
    const result = {};
    Object.entries(ValidationService.STEP_FIELDS).forEach(([stepId, fields]) => {
      result[stepId] = fields.some((field) => Boolean(errors[field]));
    });
    return result;
  }, [errors]);

  function handleSwitchPortal(portalName) {
    setActivePortal(portalName);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function navigatePatientTab(tabId) {
    if (!formProgress.unlockedSteps[tabId]) {
      showToast('Please finish the previous step first.', 'warning');
      return;
    }
    setPatientTab(tabId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleSelectTab(tabId) {
    if (activePortal === 'staff') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    navigatePatientTab(tabId);
  }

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

    setFormData((prev) => {
      const updated = new PatientRecord({ ...prev, [fieldName]: value });
      if (fieldName === 'dateOfBirth') {
        updated.age = PatientRecord.calculateAgeFromDOB(value);
      }
      return updated;
    });

    if (
      (fieldName === 'emergencyContactPhone' || fieldName === 'phoneNumber') &&
      ValidationService.hasInvalidPhoneChars(value)
    ) {
      setErrors((prev) => ({
        ...prev,
        [fieldName]: 'Phone number must contain numbers only.'
      }));
    } else if (errors[fieldName]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[fieldName];
        return next;
      });
    }
  }

  function handleFillDemoData() {
    setFormData(PatientRecord.createDemoRecord());
    setErrors({});
    setSubmittedRecord(null);
    setActivePortal('patient');
    setPatientTab('identity');
    showToast('Sample patient data loaded.');
  }

  function resetFormNow() {
    setFormData(new PatientRecord());
    setErrors({});
    setSubmittedRecord(null);
    setActivePortal('patient');
    setPatientTab('identity');
  }

  function handleRequestResetForm() {
    const hasInput = Boolean(
      formData.fullLegalName.trim() ||
        formData.chiefComplaint.trim() ||
        formData.phoneNumber.trim()
    );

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

  function validateFullForm() {
    const result = validationService.validatePatientRecord(formData);
    setErrors(result.errors);

    if (!result.isValid) {
      const firstInvalidStep = ['identity', 'emergency', 'medical'].find((stepId) =>
        ValidationService.STEP_FIELDS[stepId].some((field) => Boolean(result.errors[field]))
      );
      if (firstInvalidStep) setPatientTab(firstInvalidStep);
      showToast('Please complete all required fields.', 'warning');
      return false;
    }

    return true;
  }

  async function exportRecordToExcel(record, successMessage) {
    try {
      await excelService.exportSingleRecord(record);
      showToast(successMessage || `Exported ${record.fullLegalName} to Excel.`);
    } catch {
      showToast('Could not generate Excel file.', 'warning');
    }
  }

  async function handleSaveCopy(record = formData) {
    if (record === formData) {
      if (!formProgress.canFinishForm || !validateFullForm()) {
        showToast('Please fill out the entire form before saving a copy.', 'warning');
        return;
      }
    }
    await exportRecordToExcel(
      record,
      `Saved Excel copy for ${record.fullLegalName || 'patient'}.`
    );
  }

  function performSubmitRecord() {
    const recordToSave = new PatientRecord({
      ...formData,
      createdAt: formData.createdAt || PatientRecord.formatGoogleTimestamp(new Date())
    });

    const updatedList = storageService.saveRecord(recordToSave);
    setSavedRecords(updatedList);
    setFormData(recordToSave);
    setSubmittedRecord(recordToSave);
    setPatientTab('patient-review');

    showToast(
      isEditingExisting
        ? `Updated submission for ${recordToSave.fullLegalName}.`
        : `Submitted intake form for ${recordToSave.fullLegalName}.`
    );
  }

  function handleRequestSubmit() {
    if (!formProgress.canFinishForm || !validateFullForm()) {
      showToast('Please complete the entire form before submitting.', 'warning');
      return;
    }

    openConfirm({
      title: isEditingExisting ? 'Update Patient Submission' : 'Submit Patient Intake',
      message: isEditingExisting
        ? 'Submit changes to this existing patient record?'
        : 'Submit this completed intake form to the clinic?',
      detail: `${formData.fullLegalName} (${formData.id}) • ${formData.visitType}`,
      confirmLabel: isEditingExisting ? 'Update & Submit' : 'Submit',
      onConfirm: performSubmitRecord
    });
  }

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

  function handleRequestDeleteRecord(record) {
    openConfirm({
      title: 'Delete Patient Record',
      message: 'Permanently delete this patient record? This action cannot be undone.',
      detail: `${record.fullLegalName || 'Unnamed'} (${record.id})`,
      confirmLabel: 'Delete Record',
      variant: 'danger',
      onConfirm: () => {
        setSavedRecords(storageService.deleteRecord(record.id));
        if (inspectedPatient?.id === record.id) {
          setInspectedPatient(null);
        }
        showToast('Patient record deleted.');
      }
    });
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

  const activeTab = activePortal === 'staff' ? 'staff-records' : patientTab;
  const currentStepIndex = PATIENT_STEP_IDS.indexOf(patientTab);
  const showStepper = activePortal === 'patient' && currentStepIndex >= 0;
  const isPatientFormStep = showStepper && patientTab !== 'patient-review';
  const { canFinishForm } = formProgress;

  function handlePreviousStep() {
    if (currentStepIndex > 0) {
      setPatientTab(PATIENT_STEP_IDS[currentStepIndex - 1]);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function handleNextStep() {
    if (currentStepIndex < 0 || currentStepIndex >= PATIENT_STEP_IDS.length - 1) return;

    const stepValidation = validationService.validateStep(patientTab, formData);
    if (!stepValidation.isValid) {
      setErrors((prev) => ({ ...prev, ...stepValidation.errors }));
      showToast('Please complete all required fields before continuing.', 'warning');
      return;
    }

    const nextTabId = PATIENT_STEP_IDS[currentStepIndex + 1];
    setPatientTab(nextTabId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
          formProgress={formProgress}
          sectionErrors={sectionErrors}
        />

        <div className="app-content-panel">
          {showStepper && (
            <FormStepper
              activeTab={patientTab}
              onSelectTab={navigatePatientTab}
              formProgress={formProgress}
              sectionErrors={sectionErrors}
            />
          )}

          {isPatientFormStep && Object.keys(errors).length > 0 && (
            <div className="app-error-banner" role="alert">
              Please fix the highlighted fields before continuing.
            </div>
          )}

          <div className="view-transition" key={`${activePortal}-${activeTab}`}>
            {activePortal === 'patient' && patientTab === 'patient-dashboard' && (
              <PatientDashboard
                formData={formData}
                formProgress={formProgress}
                sectionErrors={sectionErrors}
                onNavigateSection={navigatePatientTab}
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

            {activePortal === 'patient' && patientTab === 'medical' && (
              <MedicalHistorySection
                formData={formData}
                errors={errors}
                onFieldChange={handleFieldChange}
              />
            )}

            {activePortal === 'patient' && patientTab === 'patient-review' && (
              <PatientReviewSection
                formData={formData}
                errors={errors}
                submittedRecord={submittedRecord}
                isEditingExisting={isEditingExisting}
                canFinishForm={canFinishForm}
                onEditSection={(tab) => {
                  setSubmittedRecord(null);
                  navigatePatientTab(tab);
                }}
                onSaveCopy={handleSaveCopy}
                onRequestSubmit={handleRequestSubmit}
                onStartNew={resetFormNow}
                onSwitchToStaff={() => {
                  setActivePortal('staff');
                }}
              />
            )}

            {activePortal === 'staff' && (
              <RecordsTable
                records={savedRecords}
                onInspectPatient={setInspectedPatient}
                onEditRecord={handleRequestEditRecord}
                onDeleteRecord={handleRequestDeleteRecord}
                onExportSingle={exportRecordToExcel}
                onExportAll={handleExportAllSaved}
                onStartNew={handleRequestResetForm}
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
                  {patientTab === 'medical' ? 'Review' : 'Next'}
                </button>
              </div>

              <div className="app-footer-right">
                <button
                  type="button"
                  className="btn-secondary"
                  disabled={!canFinishForm}
                  title={
                    canFinishForm
                      ? 'Download your own Excel copy of this form'
                      : 'Complete the entire form to save a copy'
                  }
                  onClick={() => handleSaveCopy()}
                >
                  Save a Copy
                </button>

                <button
                  type="button"
                  className="btn-primary"
                  disabled={!canFinishForm}
                  title={
                    canFinishForm
                      ? 'Submit completed intake form'
                      : 'Complete the entire form to submit'
                  }
                  onClick={handleRequestSubmit}
                >
                  {isEditingExisting ? 'Update & Submit' : 'Submit'}
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      <PatientChartModal
        patient={inspectedPatient}
        onClose={() => setInspectedPatient(null)}
        onEdit={handleRequestEditRecord}
        onExport={exportRecordToExcel}
        onDelete={handleRequestDeleteRecord}
      />

      <ConfirmDialog
        dialog={confirmState}
        onConfirm={handleConfirmAccept}
        onCancel={() => setConfirmState(null)}
      />

      <ToastNotification toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}

export default App;
