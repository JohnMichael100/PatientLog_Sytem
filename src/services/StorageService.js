import { PatientRecord } from '../models/PatientRecord';

/**
 * Persists patient records in browser localStorage.
 */
export class StorageService {
  constructor(storageKey = 'caretrack_patient_records_v1') {
    this.storageKey = storageKey;
  }

  getAllRecords() {
    try {
      const rawJson = localStorage.getItem(this.storageKey);
      if (!rawJson) return [];
      return JSON.parse(rawJson).map((item) => new PatientRecord(item));
    } catch (error) {
      console.error('StorageService: Failed to load records.', error);
      return [];
    }
  }

  saveRecord(record) {
    const records = this.getAllRecords();
    const instance = new PatientRecord(record);
    const index = records.findIndex((item) => item.id === instance.id);

    if (index >= 0) {
      records[index] = instance;
    } else {
      records.unshift(instance);
    }

    this.persistRecords(records);
    return records;
  }

  deleteRecord(recordId) {
    const updated = this.getAllRecords().filter((item) => item.id !== recordId);
    this.persistRecords(updated);
    return updated;
  }

  persistRecords(records) {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(records));
    } catch (error) {
      console.error('StorageService: Failed to save records.', error);
    }
  }
}
