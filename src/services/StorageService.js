// Import the PatientRecord class so loaded data is converted back into proper OOP objects
import { PatientRecord } from '../models/PatientRecord';

/**
 * ============================================================================
 * StorageService Class (OOP Service)
 * ============================================================================
 * Manages saving, loading, updating, and deleting patient records in the
 * browser's localStorage. If you later connect a backend database (like
 * Supabase or PostgreSQL), you only need to update the methods in this class.
 */
export class StorageService {
  /**
   * Constructor sets the storage key used in localStorage.
   *
   * @param {string} storageKey - Key name inside browser localStorage
   */
  constructor(storageKey = 'caretrack_patient_records_v1') {
    this.storageKey = storageKey;
  }

  /**
   * Loads all saved patient records from localStorage.
   *
   * @returns {PatientRecord[]} Array of PatientRecord instances
   */
  getAllRecords() {
    try {
      const rawJson = localStorage.getItem(this.storageKey);

      // Return an empty array if nothing has been saved yet
      if (!rawJson) {
        return [];
      }

      const parsedArray = JSON.parse(rawJson);

      // Convert each plain object back into a PatientRecord instance
      return parsedArray.map((item) => new PatientRecord(item));
    } catch (error) {
      console.error('StorageService: Failed to load records.', error);
      return [];
    }
  }

  /**
   * Saves a new patient record or updates an existing one (matched by ID).
   *
   * @param {PatientRecord} record - The patient record to save
   * @returns {PatientRecord[]} Updated list of all saved records
   */
  saveRecord(record) {
    const existingRecords = this.getAllRecords();
    const recordInstance = new PatientRecord(record);

    // Check if a record with the same ID already exists
    const existingIndex = existingRecords.findIndex(
      (item) => item.id === recordInstance.id
    );

    if (existingIndex >= 0) {
      // Update existing record
      existingRecords[existingIndex] = recordInstance;
    } else {
      // Add new record to the top of the list
      existingRecords.unshift(recordInstance);
    }

    // Save the updated array back into localStorage
    this.persistRecords(existingRecords);
    return existingRecords;
  }

  /**
   * Deletes a patient record by its unique ID.
   *
   * @param {string} recordId - The ID of the record to remove
   * @returns {PatientRecord[]} Updated list of remaining records
   */
  deleteRecord(recordId) {
    const existingRecords = this.getAllRecords();

    // Filter out the record matching the provided ID
    const updatedRecords = existingRecords.filter(
      (item) => item.id !== recordId
    );

    this.persistRecords(updatedRecords);
    return updatedRecords;
  }

  /**
   * Internal helper method to write the array to localStorage safely.
   *
   * @param {PatientRecord[]} recordsArray - Array of records to store
   */
  persistRecords(recordsArray) {
    try {
      const jsonString = JSON.stringify(recordsArray);
      localStorage.setItem(this.storageKey, jsonString);
    } catch (error) {
      console.error('StorageService: Failed to save records.', error);
    }
  }
}
