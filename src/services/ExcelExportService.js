import ExcelJS from 'exceljs';
import swuLogoUrl from '../images/SWU_LOGO.png';
import { PatientRecord } from '../models/PatientRecord';

const PALETTE = {
  navy: 'FF1B3A5C',
  navyAlt: 'FF2C4A6E',
  slateDark: 'FF334155',
  text: 'FF182433',
  muted: 'FF5A6A7B',
  placeholder: 'FF94A3B8',
  white: 'FFFFFFFF',
  surfaceSubtle: 'FFF8FAFC',
  headerSoft: 'FFEDF2F7',
  border: 'FFD5DDE6',
  borderSubtle: 'FFE6ECF2',
  danger: 'FFB42318',
  dangerSoft: 'FFFEF3F2',
  success: 'FF067647',
  successSoft: 'FFECFDF3'
};

const CENTERED_COLUMNS = new Set([
  'Timestamp',
  'Record ID',
  'Date of Birth *',
  'Age',
  'Sex / Gender *',
  'Consent to Medical Evaluation & Treatment *',
  'Billing & Insurance Sharing Consent'
]);

const ALLERGY_COLUMNS = new Set([
  'Drug / Medication Allergies',
  'Food, Latex, or Environmental Allergies',
  'Allergy Reactions'
]);

const CONSENT_COLUMNS = new Set([
  'Consent to Medical Evaluation & Treatment *',
  'Billing & Insurance Sharing Consent'
]);

const solidFill = (argb) => ({
  type: 'pattern',
  pattern: 'solid',
  fgColor: { argb }
});

/**
 * Generates Google Forms-style Microsoft Excel (.xlsx) workbooks via ExcelJS.
 *  - Single patient: "Individual Form View" + "Form Responses 1"
 *  - Multiple patients: "Form Responses 1" + "Form Summary" (live formulas)
 */
export class ExcelExportService {
  async exportSingleRecord(patientRecord) {
    const record = new PatientRecord(patientRecord);
    const safeName = (record.fullLegalName || 'Patient')
      .trim()
      .replace(/[^a-zA-Z0-9]/g, '_');
    const fileName = `SWU_CareTrack_Form_${safeName}_${this.getTodayDateStamp()}.xlsx`;

    const workbook = this.createStyledWorkbook();
    const logoImageId = await this.tryAddLogoImage(workbook);

    this.buildIndividualFormSheet(workbook, record, logoImageId);
    this.buildFormResponsesSheet(workbook, [record]);

    await this.downloadWorkbook(workbook, fileName);
  }

  async exportMultipleRecords(recordsList) {
    if (!recordsList || recordsList.length === 0) return;

    const records = recordsList.map((item) => new PatientRecord(item));
    const fileName = `SWU_CareTrack_Form_Responses_${this.getTodayDateStamp()}.xlsx`;

    const workbook = this.createStyledWorkbook();
    const logoImageId = await this.tryAddLogoImage(workbook);

    this.buildFormResponsesSheet(workbook, records);
    this.buildFormSummarySheet(workbook, records, logoImageId);

    await this.downloadWorkbook(workbook, fileName);
  }

  createStyledWorkbook() {
    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'SWU PHINMA CareTrack Healthcare Intake System';
    workbook.lastModifiedBy = 'SWU CareTrack';
    workbook.created = new Date();
    workbook.modified = new Date();
    return workbook;
  }

  async tryAddLogoImage(workbook) {
    try {
      const response = await fetch(swuLogoUrl);
      if (!response.ok) return null;
      const arrayBuffer = await response.arrayBuffer();
      return workbook.addImage({ buffer: arrayBuffer, extension: 'png' });
    } catch (err) {
      console.warn('ExcelExportService: Logo could not be embedded.', err);
      return null;
    }
  }

  buildIndividualFormSheet(workbook, record, logoImageId) {
    const sheet = workbook.addWorksheet('Individual Form View', {
      views: [{ showGridLines: false }],
      pageSetup: {
        paperSize: 9,
        orientation: 'portrait',
        fitToPage: true,
        fitToWidth: 1,
        fitToHeight: 0,
        margins: {
          left: 0.5,
          right: 0.5,
          top: 0.5,
          bottom: 0.5,
          header: 0.25,
          footer: 0.25
        }
      }
    });

    sheet.columns = [
      { key: 'num', width: 11 },
      { key: 'question', width: 42 },
      { key: 'answerA', width: 32 },
      { key: 'answerB', width: 26 }
    ];

    sheet.mergeCells('A1:D1');
    sheet.getCell('A1').fill = solidFill(PALETTE.navy);
    sheet.getRow(1).height = 8;

    sheet.mergeCells('A2:A5');
    ['B2:C2', 'B3:C3', 'B4:C4', 'B5:C5'].forEach((range) => sheet.mergeCells(range));

    for (let r = 2; r <= 5; r++) {
      sheet.getRow(r).height = r === 2 ? 25 : 18;
      for (let c = 1; c <= 4; c++) {
        sheet.getCell(r, c).fill = solidFill(PALETTE.white);
      }
    }

    if (logoImageId !== null) {
      sheet.addImage(logoImageId, {
        tl: { col: 0.14, row: 1.25 },
        ext: { width: 70, height: 70 }
      });
    }

    this.setStyledCell(sheet, 'B2', 'SWU PHINMA CareTrack — Patient Healthcare Intake Form', {
      size: 14,
      bold: true,
      color: PALETTE.text
    });
    this.setStyledCell(sheet, 'B3', 'Individual Form Response • Southwestern University PHINMA', {
      size: 10,
      color: PALETTE.muted
    });
    this.setStyledCell(
      sheet,
      'B4',
      `Patient: ${record.fullLegalName || 'Unnamed'}  |  Visit: ${record.visitType}`,
      { size: 10, bold: true, color: PALETTE.navy }
    );
    this.setStyledCell(sheet, 'B5', '* Required field', { size: 9, color: PALETTE.danger });

    this.setStyledCell(sheet, 'D2', `Record ID: ${record.id}`, {
      size: 10,
      bold: true,
      color: PALETTE.navy,
      horizontal: 'right'
    });
    this.setStyledCell(sheet, 'D3', `Submitted: ${record.createdAt}`, {
      size: 9.5,
      color: PALETTE.muted,
      horizontal: 'right'
    });
    this.setStyledCell(
      sheet,
      'D4',
      record.consentToTreat ? '☑ Consent Verified' : '☐ Consent Pending',
      {
        size: 9.5,
        bold: true,
        color: record.consentToTreat ? PALETTE.success : PALETTE.danger,
        horizontal: 'right'
      }
    );

    this.applyBoxBorder(sheet, 2, 5, 1, 4, PALETTE.border);
    sheet.getRow(6).height = 10;

    let currentRow = 7;
    let questionCounter = 1;

    record.getGoogleFormSections().forEach((section) => {
      sheet.mergeCells(currentRow, 1, currentRow, 4);
      const secCell = sheet.getCell(currentRow, 1);
      secCell.value = `  ${section.title.toUpperCase()}`;
      secCell.font = { name: 'Calibri', size: 10.5, bold: true, color: { argb: PALETTE.white } };
      secCell.fill = solidFill(PALETTE.navy);
      secCell.alignment = { vertical: 'middle', horizontal: 'left' };
      sheet.getRow(currentRow).height = 24;
      currentRow += 1;

      sheet.mergeCells(currentRow, 3, currentRow, 4);
      const subHeaders = ['#', 'Question', 'Response'];
      subHeaders.forEach((text, i) => {
        sheet.getCell(currentRow, i + 1).value = text;
      });

      for (let c = 1; c <= 4; c++) {
        const cell = sheet.getCell(currentRow, c);
        cell.font = { name: 'Calibri', size: 9.5, bold: true, color: { argb: PALETTE.text } };
        cell.fill = solidFill(PALETTE.headerSoft);
        cell.alignment = { vertical: 'middle', horizontal: c === 1 ? 'center' : 'left' };
        cell.border = this.thinBorder(PALETTE.border);
      }
      sheet.getRow(currentRow).height = 20;
      currentRow += 1;

      section.questions.forEach((q) => {
        sheet.mergeCells(currentRow, 3, currentRow, 4);

        const rawVal = q.value ? String(q.value).trim() : '';
        const isEmpty = rawVal === '';
        const isAllergyFlag =
          q.isAllergy &&
          !isEmpty &&
          rawVal.toLowerCase() !== 'none' &&
          rawVal.toLowerCase() !== 'n/a';

        const cNum = sheet.getCell(currentRow, 1);
        const cLabel = sheet.getCell(currentRow, 2);
        const cAnswer = sheet.getCell(currentRow, 3);
        const cAnswerRight = sheet.getCell(currentRow, 4);

        cNum.value = questionCounter;
        cNum.font = { name: 'Calibri', size: 9.5, color: { argb: PALETTE.muted } };
        cNum.alignment = { vertical: 'middle', horizontal: 'center' };
        cNum.fill = solidFill(PALETTE.surfaceSubtle);
        cNum.border = this.thinBorder(PALETTE.borderSubtle);

        cLabel.value = q.label;
        cLabel.font = {
          name: 'Calibri',
          size: 10,
          bold: true,
          color: { argb: isAllergyFlag ? PALETTE.danger : PALETTE.text }
        };
        cLabel.alignment = { vertical: 'middle', horizontal: 'left', wrapText: true };
        cLabel.fill = solidFill(isAllergyFlag ? PALETTE.dangerSoft : PALETTE.surfaceSubtle);
        cLabel.border = this.thinBorder(PALETTE.borderSubtle);

        cAnswer.value = isEmpty ? '—' : rawVal;
        cAnswer.alignment = { vertical: 'middle', horizontal: 'left', wrapText: true };

        if (q.isCheckbox) {
          cAnswer.font = {
            name: 'Calibri',
            size: 10,
            bold: true,
            color: { argb: q.checked ? PALETTE.success : PALETTE.danger }
          };
          cAnswer.fill = solidFill(q.checked ? PALETTE.successSoft : PALETTE.dangerSoft);
        } else if (isAllergyFlag) {
          cAnswer.font = { name: 'Calibri', size: 10, bold: true, color: { argb: PALETTE.danger } };
          cAnswer.fill = solidFill(PALETTE.dangerSoft);
        } else if (isEmpty) {
          cAnswer.font = { name: 'Calibri', size: 9.5, color: { argb: PALETTE.placeholder } };
          cAnswer.fill = solidFill(PALETTE.white);
        } else {
          cAnswer.font = { name: 'Calibri', size: 10, color: { argb: PALETTE.text } };
          cAnswer.fill = solidFill(PALETTE.white);
        }

        cAnswer.border = this.thinBorder(PALETTE.borderSubtle);
        cAnswerRight.border = this.thinBorder(PALETTE.borderSubtle);

        const lineEstimate = Math.max(
          Math.ceil(q.label.length / 36),
          Math.ceil((rawVal.length || 12) / 50),
          (rawVal.match(/\n/g) || []).length + 1
        );
        sheet.getRow(currentRow).height = Math.max(21, lineEstimate * 16 + 7);

        questionCounter += 1;
        currentRow += 1;
      });

      sheet.getRow(currentRow).height = 10;
      currentRow += 1;
    });
  }

  buildFormResponsesSheet(workbook, records) {
    const sheet = workbook.addWorksheet('Form Responses 1', {
      views: [{ state: 'frozen', xSplit: 3, ySplit: 2, showGridLines: true }],
      pageSetup: {
        paperSize: 9,
        orientation: 'landscape',
        fitToPage: true,
        fitToWidth: 1,
        fitToHeight: 0
      }
    });

    const rowObjects = records.map((rec) => rec.toExcelRow());
    const headers = Object.keys(rowObjects[0]);

    const superGroups = [
      { label: 'SUBMISSION', startCol: 1, endCol: 2, fill: PALETTE.slateDark },
      { label: '1. IDENTITY & CONTACT', startCol: 3, endCol: 13, fill: PALETTE.navy },
      { label: '2. EMERGENCY & COVERAGE', startCol: 14, endCol: 22, fill: PALETTE.navyAlt },
      { label: '3. MEDICAL HISTORY', startCol: 23, endCol: headers.length, fill: PALETTE.navy }
    ];

    sheet.getRow(1).height = 23;
    superGroups.forEach((grp) => {
      sheet.mergeCells(1, grp.startCol, 1, grp.endCol);
      const cell = sheet.getCell(1, grp.startCol);
      cell.value = grp.label;
      cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: PALETTE.white } };
      cell.fill = solidFill(grp.fill);
      cell.alignment = { vertical: 'middle', horizontal: 'center' };
      for (let c = grp.startCol; c <= grp.endCol; c++) {
        sheet.getCell(1, c).border = this.thinBorder(PALETTE.white);
      }
    });

    const headerRow = sheet.getRow(2);
    headerRow.height = 34;
    headers.forEach((headerText, idx) => {
      const cell = headerRow.getCell(idx + 1);
      cell.value = headerText;
      cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: PALETTE.text } };
      cell.fill = solidFill(PALETTE.headerSoft);
      cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
      cell.border = {
        top: { style: 'thin', color: { argb: PALETTE.border } },
        left: { style: 'thin', color: { argb: PALETTE.border } },
        right: { style: 'thin', color: { argb: PALETTE.border } },
        bottom: { style: 'medium', color: { argb: PALETTE.navy } }
      };
    });

    sheet.autoFilter = {
      from: { row: 2, column: 1 },
      to: { row: 2, column: headers.length }
    };

    rowObjects.forEach((rowObj, rIndex) => {
      const excelRow = sheet.getRow(rIndex + 3);
      const isZebra = rIndex % 2 === 1;
      let maxLines = 1;

      headers.forEach((headerKey, cIdx) => {
        const cell = excelRow.getCell(cIdx + 1);
        const val =
          rowObj[headerKey] !== undefined && rowObj[headerKey] !== null
            ? String(rowObj[headerKey])
            : '';

        cell.value = val;
        cell.font = { name: 'Calibri', size: 10, color: { argb: PALETTE.text } };
        cell.fill = solidFill(isZebra ? PALETTE.surfaceSubtle : PALETTE.white);
        cell.alignment = {
          vertical: 'middle',
          horizontal: CENTERED_COLUMNS.has(headerKey) ? 'center' : 'left',
          wrapText: true
        };
        cell.border = this.thinBorder(PALETTE.borderSubtle);

        if (headerKey === 'Full Legal Name *' || headerKey === 'Record ID') {
          cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: PALETTE.navy } };
        }

        if (CONSENT_COLUMNS.has(headerKey)) {
          const isYes = val.toLowerCase() === 'yes';
          cell.font = {
            name: 'Calibri',
            size: 10,
            bold: true,
            color: { argb: isYes ? PALETTE.success : PALETTE.danger }
          };
        }

        if (
          ALLERGY_COLUMNS.has(headerKey) &&
          val.trim() !== '' &&
          val.trim().toLowerCase() !== 'none' &&
          val.trim().toLowerCase() !== 'n/a'
        ) {
          cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: PALETTE.danger } };
          cell.fill = solidFill(PALETTE.dangerSoft);
        }

        const estLines = Math.ceil((val.length || 1) / 34);
        if (estLines > maxLines) {
          maxLines = Math.min(estLines, 5);
        }
      });

      excelRow.height = Math.max(23, maxLines * 16 + 7);
    });

    headers.forEach((headerKey, idx) => {
      let maxLen = headerKey.length;
      rowObjects.forEach((rowObj) => {
        const len = rowObj[headerKey] ? String(rowObj[headerKey]).length : 0;
        if (len > maxLen) maxLen = len;
      });
      sheet.getColumn(idx + 1).width = Math.min(Math.max(maxLen + 4, 15), 38);
    });
  }

  buildFormSummarySheet(workbook, records, logoImageId) {
    const sheet = workbook.addWorksheet('Form Summary', {
      views: [{ showGridLines: false }],
      pageSetup: {
        paperSize: 9,
        orientation: 'portrait',
        fitToPage: true,
        fitToWidth: 1,
        fitToHeight: 0
      }
    });

    sheet.columns = [{ width: 11 }, { width: 38 }, { width: 16 }, { width: 16 }];
    const lastDataRow = records.length + 2;
    const headers = Object.keys(records[0].toExcelRow());
    const colLetterFor = (headerName) => this.columnIndexToLetter(headers.indexOf(headerName) + 1);

    sheet.mergeCells('A1:D1');
    sheet.getCell('A1').fill = solidFill(PALETTE.navy);
    sheet.getRow(1).height = 8;

    sheet.mergeCells('A2:A4');
    ['B2:D2', 'B3:D3', 'B4:D4'].forEach((range) => sheet.mergeCells(range));
    for (let r = 2; r <= 4; r++) {
      sheet.getRow(r).height = r === 2 ? 25 : 18;
      for (let c = 1; c <= 4; c++) {
        sheet.getCell(r, c).fill = solidFill(PALETTE.white);
      }
    }

    if (logoImageId !== null) {
      sheet.addImage(logoImageId, {
        tl: { col: 0.16, row: 1.12 },
        ext: { width: 62, height: 62 }
      });
    }

    this.setStyledCell(sheet, 'B2', 'SWU PHINMA CareTrack — Form Responses Summary', {
      size: 13.5,
      bold: true,
      color: PALETTE.text
    });
    this.setStyledCell(sheet, 'B3', 'Linked to "Form Responses 1" via live Excel formulas', {
      size: 10,
      color: PALETTE.muted
    });
    this.setStyledCell(
      sheet,
      'B4',
      `Generated: ${PatientRecord.formatGoogleTimestamp(new Date())}`,
      { size: 9.5, color: PALETTE.muted }
    );
    this.applyBoxBorder(sheet, 2, 4, 1, 4, PALETTE.border);

    sheet.getRow(5).height = 12;

    const totalCellRef = 'C7';
    this.writeSummaryTableHeader(sheet, 6, 'OVERVIEW', PALETTE.navy);

    const nameCol = colLetterFor('Full Legal Name *');
    const treatConsentCol = colLetterFor('Consent to Medical Evaluation & Treatment *');
    const shareConsentCol = colLetterFor('Billing & Insurance Sharing Consent');

    const kpiRows = [
      {
        label: 'Total Form Responses',
        formula: `COUNTA('Form Responses 1'!${nameCol}3:${nameCol}${lastDataRow})`,
        pctVal: 1
      },
      {
        label: 'Consent to Treatment Confirmed',
        formula: `COUNTIF('Form Responses 1'!${treatConsentCol}3:${treatConsentCol}${lastDataRow},"Yes")`,
        pctVal: { formula: `IF(${totalCellRef}>0,C8/${totalCellRef},0)` }
      },
      {
        label: 'Billing & Insurance Sharing Authorized',
        formula: `COUNTIF('Form Responses 1'!${shareConsentCol}3:${shareConsentCol}${lastDataRow},"Yes")`,
        pctVal: { formula: `IF(${totalCellRef}>0,C9/${totalCellRef},0)` }
      }
    ];

    let rowPtr = 7;
    kpiRows.forEach((item, idx) => {
      this.writeSummaryDataRow(
        sheet,
        rowPtr,
        idx + 1,
        item.label,
        { formula: item.formula },
        item.pctVal,
        idx % 2 === 1
      );
      rowPtr += 1;
    });

    rowPtr += 1;

    const breakdowns = [
      {
        title: 'SEX / GENDER',
        fill: PALETTE.navy,
        col: colLetterFor('Sex / Gender *'),
        categories: ['Female', 'Male', 'Non-Binary', 'Prefer not to say']
      },
      {
        title: 'VISIT TYPE',
        fill: PALETTE.navyAlt,
        col: colLetterFor('Visit Type'),
        categories: [
          'General Check-up',
          'Follow-up Consultation',
          'Laboratory / Diagnostic Request',
          'Vaccination / Immunization',
          'Medical Certificate / Clearance',
          'Urgent Care / Acute Symptoms'
        ]
      },
      {
        title: 'BILLING PREFERENCE',
        fill: PALETTE.navy,
        col: colLetterFor('Billing / Payment Preference'),
        categories: [
          'Self-Pay',
          'PhilHealth',
          'HMO / Private Insurance',
          'HMO + PhilHealth',
          'Company Sponsored'
        ]
      },
      {
        title: 'SMOKING / VAPING STATUS',
        fill: PALETTE.navyAlt,
        col: colLetterFor('Smoking / Vaping Status'),
        categories: [
          'Never Smoked',
          'Former Smoker',
          'Occasional Smoker / Vaper',
          'Daily Smoker / Vaper'
        ]
      }
    ];

    breakdowns.forEach((group) => {
      rowPtr = this.writeCategoryBreakdownTable(
        sheet,
        rowPtr,
        group.title,
        group.fill,
        group.col,
        lastDataRow,
        totalCellRef,
        group.categories
      );
    });
  }

  setStyledCell(sheet, ref, value, { size = 10, bold = false, color = PALETTE.text, horizontal = 'left' }) {
    const cell = sheet.getCell(ref);
    cell.value = value;
    cell.font = { name: 'Calibri', size, bold, color: { argb: color } };
    cell.alignment = { vertical: 'middle', horizontal };
  }

  writeCategoryBreakdownTable(
    sheet,
    startRow,
    title,
    fillHex,
    targetColLetter,
    lastDataRow,
    totalCellRef,
    categories
  ) {
    this.writeSummaryTableHeader(sheet, startRow, title, fillHex);
    let r = startRow + 1;

    categories.forEach((cat, idx) => {
      this.writeSummaryDataRow(
        sheet,
        r,
        idx + 1,
        cat,
        { formula: `COUNTIF('Form Responses 1'!${targetColLetter}3:${targetColLetter}${lastDataRow},"${cat}")` },
        { formula: `IF(${totalCellRef}>0,C${r}/${totalCellRef},0)` },
        idx % 2 === 1
      );
      r += 1;
    });

    sheet.getRow(r).height = 12;
    return r + 1;
  }

  writeSummaryTableHeader(sheet, rowNum, title, fillHex) {
    const row = sheet.getRow(rowNum);
    row.height = 23;
    ['#', title, 'Count', '% Share'].forEach((text, i) => {
      const cell = row.getCell(i + 1);
      cell.value = text;
      cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: PALETTE.white } };
      cell.fill = solidFill(fillHex);
      cell.alignment = { vertical: 'middle', horizontal: i === 1 ? 'left' : 'center' };
      cell.border = this.thinBorder(PALETTE.white);
    });
  }

  writeSummaryDataRow(sheet, rowNum, index, label, countVal, pctVal, isZebra) {
    const row = sheet.getRow(rowNum);
    row.height = 20;
    const bg = isZebra ? PALETTE.surfaceSubtle : PALETTE.white;

    const values = [index, label, countVal, pctVal];
    values.forEach((val, i) => {
      const cell = row.getCell(i + 1);
      cell.value = val;
      if (i === 3) cell.numFmt = '0.0%';
      cell.font = {
        name: 'Calibri',
        size: 10,
        bold: i === 2,
        color: { argb: i === 2 ? PALETTE.navy : PALETTE.text }
      };
      cell.fill = solidFill(bg);
      cell.alignment = { vertical: 'middle', horizontal: i === 1 ? 'left' : 'center' };
      cell.border = this.thinBorder(PALETTE.borderSubtle);
    });
  }

  thinBorder(argbColor) {
    const edge = { style: 'thin', color: { argb: argbColor } };
    return { top: edge, left: edge, bottom: edge, right: edge };
  }

  applyBoxBorder(sheet, r1, r2, c1, c2, argbColor) {
    const edge = { style: 'thin', color: { argb: argbColor } };
    for (let r = r1; r <= r2; r++) {
      for (let c = c1; c <= c2; c++) {
        sheet.getCell(r, c).border = {
          top: r === r1 ? edge : undefined,
          bottom: r === r2 ? edge : undefined,
          left: c === c1 ? edge : undefined,
          right: c === c2 ? edge : undefined
        };
      }
    }
  }

  async downloadWorkbook(workbook, fileName) {
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    });

    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  }

  columnIndexToLetter(colIndex) {
    let letter = '';
    let n = colIndex;
    while (n > 0) {
      const rem = (n - 1) % 26;
      letter = String.fromCharCode(65 + rem) + letter;
      n = Math.floor((n - 1) / 26);
    }
    return letter;
  }

  getTodayDateStamp() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
}
