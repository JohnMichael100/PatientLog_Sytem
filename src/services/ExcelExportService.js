import ExcelJS from 'exceljs';
import swuLogoUrl from '../images/SWU_LOGO.png';
import { PatientRecord } from '../models/PatientRecord';

/**
 * ============================================================================
 * ExcelExportService Class (OOP Service — Powered by ExcelJS)
 * ============================================================================
 * Generates clean, professional Google Forms-style Microsoft Excel (.xlsx)
 * files using a restrained clinical navy & neutral slate palette.
 *
 *  - Single Patient Export:
 *      1. "Individual Form View" — Printable Google Form-style response sheet
 *         with embedded SWU PHINMA logo, section banners, checkboxes (☑/☐),
 *         and subtle allergy highlighting.
 *      2. "Form Responses 1" — Classic Google Forms linked spreadsheet table.
 *
 *  - All Records Export:
 *      1. "Form Responses 1" — Timestamp-first response sheet with frozen
 *         headers, AutoFilters, and clean borders.
 *      2. "Form Summary" — Live Excel formula analytics (COUNTA, COUNTIF, %).
 */
export class ExcelExportService {
  async exportSingleRecord(patientRecord) {
    const record = new PatientRecord(patientRecord);
    const safeName = (record.fullLegalName || 'Patient')
      .trim()
      .replace(/[^a-zA-Z0-9]/g, '_');
    const dateStamp = this.getTodayDateStamp();
    const fileName = `SWU_CareTrack_Form_${safeName}_${dateStamp}.xlsx`;

    const workbook = this.createStyledWorkbook();
    const logoImageId = await this.tryAddLogoImage(workbook);

    this.buildIndividualFormSheet(workbook, record, logoImageId);
    this.buildFormResponsesSheet(workbook, [record]);

    await this.downloadWorkbook(workbook, fileName);
  }

  async exportMultipleRecords(recordsList) {
    if (!recordsList || recordsList.length === 0) {
      return;
    }

    const records = recordsList.map((item) => new PatientRecord(item));
    const dateStamp = this.getTodayDateStamp();
    const fileName = `SWU_CareTrack_Form_Responses_${dateStamp}.xlsx`;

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
      return workbook.addImage({
        buffer: arrayBuffer,
        extension: 'png'
      });
    } catch (err) {
      console.warn('ExcelExportService: Logo could not be embedded.', err);
      return null;
    }
  }

  /**
   * Sheet: "Individual Form View" (clean Google Form layout)
   */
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

    // Row 1: Subtle Navy Top Bar
    sheet.mergeCells('A1:D1');
    sheet.getCell('A1').fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF1B3A5C' }
    };
    sheet.getRow(1).height = 8;

    // Rows 2-5: Form Title Header Card
    sheet.mergeCells('A2:A5');
    sheet.mergeCells('B2:C2');
    sheet.mergeCells('B3:C3');
    sheet.mergeCells('B4:C4');
    sheet.mergeCells('B5:C5');

    for (let r = 2; r <= 5; r++) {
      sheet.getRow(r).height = r === 2 ? 25 : 18;
      for (let c = 1; c <= 4; c++) {
        sheet.getCell(r, c).fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFFFFFFF' }
        };
      }
    }

    if (logoImageId !== null) {
      sheet.addImage(logoImageId, {
        tl: { col: 0.14, row: 1.25 },
        ext: { width: 70, height: 70 }
      });
    }

    const titleCell = sheet.getCell('B2');
    titleCell.value = 'SWU PHINMA CareTrack — Patient Healthcare Intake Form';
    titleCell.font = { name: 'Calibri', size: 14, bold: true, color: { argb: 'FF182433' } };
    titleCell.alignment = { vertical: 'middle', horizontal: 'left' };

    const subCell = sheet.getCell('B3');
    subCell.value = 'Individual Form Response • Southwestern University PHINMA';
    subCell.font = { name: 'Calibri', size: 10, color: { argb: 'FF5A6A7B' } };
    subCell.alignment = { vertical: 'middle', horizontal: 'left' };

    const patientLine = sheet.getCell('B4');
    patientLine.value = `Patient: ${record.fullLegalName || 'Unnamed'}  |  Visit: ${record.visitType}`;
    patientLine.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FF1B3A5C' } };
    patientLine.alignment = { vertical: 'middle', horizontal: 'left' };

    const reqLegend = sheet.getCell('B5');
    reqLegend.value = '* Required field';
    reqLegend.font = { name: 'Calibri', size: 9, color: { argb: 'FFB42318' } };
    reqLegend.alignment = { vertical: 'middle', horizontal: 'left' };

    const idLabel = sheet.getCell('D2');
    idLabel.value = `Record ID: ${record.id}`;
    idLabel.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FF1B3A5C' } };
    idLabel.alignment = { vertical: 'middle', horizontal: 'right' };

    const tsLabel = sheet.getCell('D3');
    tsLabel.value = `Submitted: ${record.createdAt}`;
    tsLabel.font = { name: 'Calibri', size: 9.5, color: { argb: 'FF5A6A7B' } };
    tsLabel.alignment = { vertical: 'middle', horizontal: 'right' };

    const consentBadge = sheet.getCell('D4');
    consentBadge.value = record.consentToTreat
      ? '☑ Consent Verified'
      : '☐ Consent Pending';
    consentBadge.font = {
      name: 'Calibri',
      size: 9.5,
      bold: true,
      color: { argb: record.consentToTreat ? 'FF067647' : 'FFB42318' }
    };
    consentBadge.alignment = { vertical: 'middle', horizontal: 'right' };

    this.applyBoxBorder(sheet, 2, 5, 1, 4, 'FFD5DDE6');
    sheet.getRow(6).height = 10;

    let currentRow = 7;
    let questionCounter = 1;
    const sections = record.getGoogleFormSections();

    sections.forEach((section) => {
      // Uniform Navy Section Header Banner
      sheet.mergeCells(currentRow, 1, currentRow, 4);
      const secCell = sheet.getCell(currentRow, 1);
      secCell.value = `  ${section.title.toUpperCase()}`;
      secCell.font = { name: 'Calibri', size: 10.5, bold: true, color: { argb: 'FFFFFFFF' } };
      secCell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF1B3A5C' }
      };
      secCell.alignment = { vertical: 'middle', horizontal: 'left' };
      sheet.getRow(currentRow).height = 24;
      currentRow += 1;

      // Sub-Header Row
      sheet.mergeCells(currentRow, 3, currentRow, 4);
      const hNum = sheet.getCell(currentRow, 1);
      const hQ = sheet.getCell(currentRow, 2);
      const hA = sheet.getCell(currentRow, 3);
      hNum.value = '#';
      hQ.value = 'Question';
      hA.value = 'Response';

      [hNum, hQ, hA, sheet.getCell(currentRow, 4)].forEach((cell, idx) => {
        cell.font = { name: 'Calibri', size: 9.5, bold: true, color: { argb: 'FF182433' } };
        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFEDF2F7' }
        };
        cell.alignment = {
          vertical: 'middle',
          horizontal: idx === 0 ? 'center' : 'left'
        };
        cell.border = this.thinBorder('FFD5DDE6');
      });
      sheet.getRow(currentRow).height = 20;
      currentRow += 1;

      // Question & Response Rows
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
        cNum.font = { name: 'Calibri', size: 9.5, color: { argb: 'FF5A6A7B' } };
        cNum.alignment = { vertical: 'middle', horizontal: 'center' };
        cNum.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF8FAFC' } };
        cNum.border = this.thinBorder('FFE6ECF2');

        cLabel.value = q.label;
        cLabel.font = {
          name: 'Calibri',
          size: 10,
          bold: true,
          color: { argb: isAllergyFlag ? 'FFB42318' : 'FF182433' }
        };
        cLabel.alignment = { vertical: 'middle', horizontal: 'left', wrapText: true };
        cLabel.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: isAllergyFlag ? 'FFFEF3F2' : 'FFF8FAFC' }
        };
        cLabel.border = this.thinBorder('FFE6ECF2');

        cAnswer.value = isEmpty ? '—' : rawVal;
        cAnswer.alignment = { vertical: 'middle', horizontal: 'left', wrapText: true };

        if (q.isCheckbox) {
          cAnswer.font = {
            name: 'Calibri',
            size: 10,
            bold: true,
            color: { argb: q.checked ? 'FF067647' : 'FFB42318' }
          };
          cAnswer.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: q.checked ? 'FFECFDF3' : 'FFFEF3F2' }
          };
        } else if (isAllergyFlag) {
          cAnswer.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FFB42318' } };
          cAnswer.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFEF3F2' } };
        } else if (isEmpty) {
          cAnswer.font = { name: 'Calibri', size: 9.5, color: { argb: 'FF94A3B8' } };
          cAnswer.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFFFFF' } };
        } else {
          cAnswer.font = { name: 'Calibri', size: 10, color: { argb: 'FF182433' } };
          cAnswer.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFFFFF' } };
        }

        cAnswer.border = this.thinBorder('FFE6ECF2');
        cAnswerRight.border = this.thinBorder('FFE6ECF2');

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

  /**
   * Sheet: "Form Responses 1" (Google Forms linked spreadsheet layout)
   */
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

    // Restrained Navy & Slate Section Super-Headers
    const superGroups = [
      { label: 'SUBMISSION', startCol: 1, endCol: 2, fill: 'FF334155' },
      { label: '1. IDENTITY & CONTACT', startCol: 3, endCol: 13, fill: 'FF1B3A5C' },
      { label: '2. EMERGENCY & COVERAGE', startCol: 14, endCol: 22, fill: 'FF2C4A6E' },
      { label: '3. CLINICAL SNAPSHOT', startCol: 23, endCol: 36, fill: 'FF1B3A5C' },
      { label: '4. CHECK-UP & VITALS', startCol: 37, endCol: 44, fill: 'FF2C4A6E' }
    ];

    sheet.getRow(1).height = 23;
    superGroups.forEach((grp) => {
      sheet.mergeCells(1, grp.startCol, 1, grp.endCol);
      const cell = sheet.getCell(1, grp.startCol);
      cell.value = grp.label;
      cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FFFFFFFF' } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: grp.fill } };
      cell.alignment = { vertical: 'middle', horizontal: 'center' };
      for (let c = grp.startCol; c <= grp.endCol; c++) {
        sheet.getCell(1, c).border = this.thinBorder('FFFFFFFF');
      }
    });

    // Row 2: Question Headers
    const headerRow = sheet.getRow(2);
    headerRow.height = 34;
    headers.forEach((headerText, idx) => {
      const colNum = idx + 1;
      const cell = headerRow.getCell(colNum);
      cell.value = headerText;
      cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FF182433' } };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFEDF2F7' }
      };
      cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
      cell.border = {
        top: { style: 'thin', color: { argb: 'FFD5DDE6' } },
        left: { style: 'thin', color: { argb: 'FFD5DDE6' } },
        right: { style: 'thin', color: { argb: 'FFD5DDE6' } },
        bottom: { style: 'medium', color: { argb: 'FF1B3A5C' } }
      };
    });

    sheet.autoFilter = {
      from: { row: 2, column: 1 },
      to: { row: 2, column: headers.length }
    };

    const centeredColumns = new Set([
      'Timestamp',
      'Record ID',
      'Date of Birth *',
      'Age',
      'Sex / Gender *',
      'Consent to Medical Evaluation & Treatment *',
      'Billing & Insurance Sharing Consent',
      'Blood Pressure (mmHg)',
      'Heart Rate (bpm)',
      'Temperature (°C)',
      'Height (cm)',
      'Weight (kg)',
      'Calculated BMI'
    ]);

    const allergyColumns = new Set([
      'Drug / Medication Allergies',
      'Food, Latex, or Environmental Allergies',
      'Allergy Reactions'
    ]);

    const consentColumns = new Set([
      'Consent to Medical Evaluation & Treatment *',
      'Billing & Insurance Sharing Consent'
    ]);

    rowObjects.forEach((rowObj, rIndex) => {
      const excelRowNum = rIndex + 3;
      const excelRow = sheet.getRow(excelRowNum);
      const isZebra = rIndex % 2 === 1;
      let maxLines = 1;

      headers.forEach((headerKey, cIdx) => {
        const colNum = cIdx + 1;
        const cell = excelRow.getCell(colNum);
        const val =
          rowObj[headerKey] !== undefined && rowObj[headerKey] !== null
            ? String(rowObj[headerKey])
            : '';

        cell.value = val;
        cell.font = { name: 'Calibri', size: 10, color: { argb: 'FF182433' } };
        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: isZebra ? 'FFF8FAFC' : 'FFFFFFFF' }
        };
        cell.alignment = {
          vertical: 'middle',
          horizontal: centeredColumns.has(headerKey) ? 'center' : 'left',
          wrapText: true
        };
        cell.border = this.thinBorder('FFE6ECF2');

        if (headerKey === 'Full Legal Name *' || headerKey === 'Record ID') {
          cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FF1B3A5C' } };
        }

        if (consentColumns.has(headerKey)) {
          const isYes = val.toLowerCase() === 'yes';
          cell.font = {
            name: 'Calibri',
            size: 10,
            bold: true,
            color: { argb: isYes ? 'FF067647' : 'FFB42318' }
          };
        }

        if (
          allergyColumns.has(headerKey) &&
          val.trim() !== '' &&
          val.trim().toLowerCase() !== 'none' &&
          val.trim().toLowerCase() !== 'n/a'
        ) {
          cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FFB42318' } };
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFEF3F2' } };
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

  /**
   * Sheet: "Form Summary" (live Excel formulas linked to Form Responses 1)
   */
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

    sheet.columns = [
      { width: 11 },
      { width: 38 },
      { width: 16 },
      { width: 16 }
    ];

    const lastDataRow = records.length + 2;

    sheet.mergeCells('A1:D1');
    sheet.getCell('A1').fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF1B3A5C' }
    };
    sheet.getRow(1).height = 8;

    sheet.mergeCells('A2:A4');
    sheet.mergeCells('B2:D2');
    sheet.mergeCells('B3:D3');
    sheet.mergeCells('B4:D4');
    for (let r = 2; r <= 4; r++) {
      sheet.getRow(r).height = r === 2 ? 25 : 18;
      for (let c = 1; c <= 4; c++) {
        sheet.getCell(r, c).fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFFFFFFF' }
        };
      }
    }

    if (logoImageId !== null) {
      sheet.addImage(logoImageId, {
        tl: { col: 0.16, row: 1.12 },
        ext: { width: 62, height: 62 }
      });
    }

    sheet.getCell('B2').value = 'SWU PHINMA CareTrack — Form Responses Summary';
    sheet.getCell('B2').font = { name: 'Calibri', size: 13.5, bold: true, color: { argb: 'FF182433' } };
    sheet.getCell('B2').alignment = { vertical: 'middle', horizontal: 'left' };

    sheet.getCell('B3').value = 'Linked to "Form Responses 1" via live Excel formulas';
    sheet.getCell('B3').font = { name: 'Calibri', size: 10, color: { argb: 'FF5A6A7B' } };

    sheet.getCell('B4').value = `Generated: ${PatientRecord.formatGoogleTimestamp(new Date())}`;
    sheet.getCell('B4').font = { name: 'Calibri', size: 9.5, color: { argb: 'FF5A6A7B' } };
    this.applyBoxBorder(sheet, 2, 4, 1, 4, 'FFD5DDE6');

    sheet.getRow(5).height = 12;

    const totalCellRef = 'C7';
    this.writeSummaryTableHeader(sheet, 6, 'OVERVIEW', 'FF1B3A5C');

    const kpiRows = [
      {
        label: 'Total Form Responses',
        formula: `COUNTA('Form Responses 1'!C3:C${lastDataRow})`,
        pctFormula: '1'
      },
      {
        label: 'Consent to Treatment Confirmed',
        formula: `COUNTIF('Form Responses 1'!U3:U${lastDataRow},"Yes")`,
        pctFormula: `IF(${totalCellRef}>0,C8/${totalCellRef},0)`
      },
      {
        label: 'Billing & Insurance Sharing Authorized',
        formula: `COUNTIF('Form Responses 1'!V3:V${lastDataRow},"Yes")`,
        pctFormula: `IF(${totalCellRef}>0,C9/${totalCellRef},0)`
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
        idx === 0 ? 1 : { formula: item.pctFormula },
        idx % 2 === 1
      );
      rowPtr += 1;
    });

    rowPtr += 1;

    rowPtr = this.writeCategoryBreakdownTable(
      sheet,
      rowPtr,
      'SEX / GENDER',
      'FF1B3A5C',
      'F',
      lastDataRow,
      totalCellRef,
      ['Female', 'Male', 'Non-Binary', 'Prefer not to say']
    );

    rowPtr = this.writeCategoryBreakdownTable(
      sheet,
      rowPtr,
      'VISIT / CHECK-UP TYPE',
      'FF2C4A6E',
      'AK',
      lastDataRow,
      totalCellRef,
      [
        'General Check-up',
        'Follow-up Consultation',
        'Laboratory / Diagnostic Request',
        'Vaccination / Immunization',
        'Medical Certificate / Clearance',
        'Urgent Care / Acute Symptoms'
      ]
    );

    rowPtr = this.writeCategoryBreakdownTable(
      sheet,
      rowPtr,
      'BILLING PREFERENCE',
      'FF1B3A5C',
      'T',
      lastDataRow,
      totalCellRef,
      [
        'Self-Pay',
        'PhilHealth',
        'HMO / Private Insurance',
        'HMO + PhilHealth',
        'Company Sponsored'
      ]
    );

    this.writeCategoryBreakdownTable(
      sheet,
      rowPtr,
      'SMOKING / VAPING STATUS',
      'FF2C4A6E',
      'AG',
      lastDataRow,
      totalCellRef,
      [
        'Never Smoked',
        'Former Smoker',
        'Occasional Smoker / Vaper',
        'Daily Smoker / Vaper'
      ]
    );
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
        {
          formula: `COUNTIF('Form Responses 1'!${targetColLetter}3:${targetColLetter}${lastDataRow},"${cat}")`
        },
        {
          formula: `IF(${totalCellRef}>0,C${r}/${totalCellRef},0)`
        },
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
    const labels = ['#', title, 'Count', '% Share'];
    labels.forEach((text, i) => {
      const cell = row.getCell(i + 1);
      cell.value = text;
      cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FFFFFFFF' } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: fillHex } };
      cell.alignment = {
        vertical: 'middle',
        horizontal: i === 1 ? 'left' : 'center'
      };
      cell.border = this.thinBorder('FFFFFFFF');
    });
  }

  writeSummaryDataRow(sheet, rowNum, index, label, countVal, pctVal, isZebra) {
    const row = sheet.getRow(rowNum);
    row.height = 20;
    const bg = isZebra ? 'FFF8FAFC' : 'FFFFFFFF';

    const c1 = row.getCell(1);
    const c2 = row.getCell(2);
    const c3 = row.getCell(3);
    const c4 = row.getCell(4);

    c1.value = index;
    c2.value = label;
    c3.value = countVal;
    c4.value = pctVal;
    c4.numFmt = '0.0%';

    [c1, c2, c3, c4].forEach((cell, i) => {
      cell.font = {
        name: 'Calibri',
        size: 10,
        bold: i === 2,
        color: { argb: i === 2 ? 'FF1B3A5C' : 'FF182433' }
      };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: bg } };
      cell.alignment = {
        vertical: 'middle',
        horizontal: i === 1 ? 'left' : 'center'
      };
      cell.border = this.thinBorder('FFE6ECF2');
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
        const cell = sheet.getCell(r, c);
        cell.border = {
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

  getTodayDateStamp() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
}
