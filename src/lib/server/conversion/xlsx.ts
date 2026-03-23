// src/lib/server/conversion/xlsx.ts
import * as XLSX from 'xlsx';
import type { ConversionResult } from './converter';

/**
 * Convert XLSX (Excel) file to Markdown
 *
 * Converts spreadsheet data into structured markdown tables,
 * preserving sheet names and cell values.
 */
export async function convertXLSX(buffer: Buffer): Promise<ConversionResult> {
  try {
    const workbook = XLSX.read(buffer, {
      type: 'buffer',
      cellDates: true,
      cellStyles: false,
      cellFormula: true
    });

    if (!workbook.SheetNames || workbook.SheetNames.length === 0) {
      return {
        success: false,
        error: 'No sheets found in the Excel file'
      };
    }

    const markdownParts: string[] = [];
    const metadata: ConversionResult['metadata'] = {
      originalFormat: 'xlsx',
      wordCount: 0,
      sheets: workbook.SheetNames.length
    };

    // Process each sheet
    for (const sheetName of workbook.SheetNames) {
      const worksheet = workbook.Sheets[sheetName];

      if (!worksheet) continue;

      // Add sheet heading
      markdownParts.push(`## Sheet: ${sheetName}\n`);

      // Convert sheet to JSON for processing
      const jsonData = XLSX.utils.sheet_to_json(worksheet, {
        header: 1,
        defval: '',
        raw: false
      }) as unknown[][];

      if (jsonData.length === 0) {
        markdownParts.push('*Empty sheet*\n');
        continue;
      }

      // Find the maximum number of columns
      const maxCols = Math.max(...jsonData.map(row =>
        Array.isArray(row) ? row.length : 0
      ));

      if (maxCols === 0) {
        markdownParts.push('*Empty sheet*\n');
        continue;
      }

      // Convert to markdown table
      const tableRows: string[] = [];

      // Find first non-empty row as header
      let headerRowIndex = 0;
      for (let i = 0; i < jsonData.length; i++) {
        const row = jsonData[i] as unknown[];
        if (row && row.some(cell => cell !== '' && cell !== null && cell !== undefined)) {
          headerRowIndex = i;
          break;
        }
      }

      // Extract headers
      const headers = (jsonData[headerRowIndex] as unknown[] || []).map((cell, idx) => {
        const value = formatCellValue(cell);
        return value || `Column ${idx + 1}`;
      });

      // Ensure consistent column count
      const colCount = Math.max(headers.length, maxCols);

      // Create table header
      tableRows.push('| ' + headers.map(h => h.padEnd(15)).join(' | ') + ' |');
      tableRows.push('| ' + headers.map(() => '---'.padEnd(15)).join(' | ') + ' |');

      // Create table rows (skip header row)
      for (let i = headerRowIndex + 1; i < jsonData.length; i++) {
        const row = jsonData[i] as unknown[];
        if (!row || row.every(cell => cell === '' || cell === null || cell === undefined)) {
          continue; // Skip empty rows
        }

        const cells = Array(colCount).fill('').map((_, idx) => {
          const value = row[idx];
          return formatCellValue(value);
        });

        tableRows.push('| ' + cells.map(c => c.padEnd(15)).join(' | ') + ' |');
      }

      markdownParts.push(tableRows.join('\n') + '\n');

      // Add summary statistics
      const dataRowCount = tableRows.length - 2; // Exclude header and separator
      markdownParts.push(`\n*${dataRows} rows in this sheet*\n`);

      // Update word count
      const sheetText = markdownParts.join(' ');
      metadata.wordCount += sheetText.split(/\s+/).filter(Boolean).length;
    }

    const markdown = markdownParts.join('\n');

    return {
      success: true,
      markdown: markdown.trim(),
      metadata
    };

    function formatCellValue(cell: unknown): string {
      if (cell === null || cell === undefined) return '';

      // Handle Date objects
      if (cell instanceof Date) {
        return cell.toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'short',
          day: 'numeric'
        });
      }

      // Handle numbers
      if (typeof cell === 'number') {
        // Check if it's likely a date serial number
        if (cell > 25569 && cell < 60000) {
          const date = new Date((cell - 25569) * 86400 * 1000);
          if (!isNaN(date.getTime())) {
            return date.toLocaleDateString('en-US');
          }
        }
        return cell.toLocaleString();
      }

      // Handle strings
      if (typeof cell === 'string') {
        // Escape markdown special characters
        return cell
          .replace(/\|/g, '\\|')
          .replace(/\n/g, ' ')
          .trim();
      }

      // Handle booleans
      if (typeof cell === 'boolean') {
        return cell ? 'Yes' : 'No';
      }

      return String(cell);
    }
  } catch (error) {
    console.error('XLSX conversion error:', error);
    return {
      success: false,
      error: error instanceof Error
        ? `Failed to convert Excel file: ${error.message}`
        : 'Failed to convert Excel file'
    };
  }
}

// Export for testing
export const _internal = {
  formatCellValue: (cell: unknown) => {
    if (cell === null || cell === undefined) return '';
    if (cell instanceof Date) {
      return cell.toLocaleDateString('en-US');
    }
    if (typeof cell === 'number') return cell.toLocaleString();
    if (typeof cell === 'string') return cell.replace(/\|/g, '\\|').replace(/\n/g, ' ');
    if (typeof cell === 'boolean') return cell ? 'Yes' : 'No';
    return String(cell);
  }
};
