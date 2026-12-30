# 🏥 CareTrack — Patient Healthcare Intake System

A clean, modular, OOP-structured React system for collecting patient medical intake information and exporting records directly to **Microsoft Excel (.xlsx)**.

## 🚀 How to Run in VS Code

1. Extract this ZIP folder and open the `healthcare-intake-system` folder in **VS Code**.
2. Open the integrated terminal (`Ctrl + ~`).
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
5. Open the local URL shown in the terminal (usually `http://localhost:5173`).

## 📁 Folder Structure

- `src/models/` — Object-Oriented data model (`PatientRecord.js`)
- `src/services/` — Business logic classes (`ValidationService.js`, `StorageService.js`, `ExcelExportService.js`)
- `src/components/` — Modular UI sections, each with its own `.jsx` and dedicated `.css` file
- `src/styles/` — Global design tokens (`global.css`) and main app shell layout (`App.css`)

## ✨ Features

- **Identity & Contact Details** (with automatic age calculation from date of birth)
- **Emergency Contact & Coverage** (PhilHealth, HMO/private plan, billing & consent preferences)
- **Essential Clinical Snapshot** (chief complaint, allergies, medications, medical/surgical history, social context)
- **Medical Check-up & Vitals** (BP, heart rate, temperature, height, weight, auto-calculated BMI, visit purpose)
- **Excel Export (.xlsx)** — Export the current patient form or export all saved records into a formatted Excel spreadsheet
- **Local Storage Persistence** — Save, edit, and manage patient records right inside the browser
