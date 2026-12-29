import Papa from 'papaparse';
import { parseEntry } from './cinParser.js';

export function parseRawText(text, delimiterMode = 'auto') {
  const rawLines = String(text ?? '')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n');

  const emptyCount = rawLines.filter((l) => l.trim() === '').length;
  const nonEmptyText = rawLines.filter((l) => l.trim() !== '').join('\n');

  if (!nonEmptyText) {
    return { rows: [], emptyCount, maxCols: 1 };
  }

  if (delimiterMode === 'newline') {
    const rows = nonEmptyText.split('\n').map((line) => [line.trim()]);
    return { rows, emptyCount, maxCols: 1 };
  }

  let delimiter = '';
  if (delimiterMode === 'comma') delimiter = ',';
  else if (delimiterMode === 'tab') delimiter = '\t';

  const result = Papa.parse(nonEmptyText, {
    delimiter,
    skipEmptyLines: true,
  });

  const rows = (result.data || []).map((row) =>
    Array.isArray(row) ? row.map((cell) => String(cell ?? '').trim()) : [String(row ?? '').trim()]
  );

  const maxCols = rows.reduce((max, r) => Math.max(max, r.length), 1);
  const normalized = rows.map((r) => {
    const copy = [...r];
    while (copy.length < maxCols) copy.push('');
    return copy;
  });

  return { rows: normalized, emptyCount, maxCols };
}

export function detectColumnMappings(parsedRows, hasHeader) {
  if (!parsedRows || parsedRows.length === 0) return { 0: 'code' };

  const maxCols = parsedRows[0].length;
  const mappings = {};

  for (let i = 0; i < maxCols; i++) {
    const header = hasHeader ? (parsedRows[0][i] || '').toLowerCase() : '';
    if (header.includes('cin') || header.includes('llpin') || header.includes('code') || i === 0) {
      if (!Object.values(mappings).includes('code')) {
        mappings[i] = 'code';
      } else {
        mappings[i] = 'ignore';
      }
    } else if (header.includes('name') || header.includes('company') || header.includes('entity')) {
      mappings[i] = 'name';
    } else if (header.includes('note') || header.includes('remark') || header.includes('comment')) {
      mappings[i] = 'note';
    } else {
      mappings[i] = 'ignore';
    }
  }

  if (!Object.values(mappings).includes('code')) {
    mappings[0] = 'code';
  }

  return mappings;
}

export function autoDetectHeader(parsedRows) {
  if (!parsedRows || parsedRows.length <= 1) return false;
  const firstRow = parsedRows[0].map((c) => c.toLowerCase());
  const headerKeywords = ['cin', 'llpin', 'code', 'number', 'id', 'company', 'name', 'note', 'remark'];
  return firstRow.some((cell) => headerKeywords.some((kw) => cell.includes(kw)));
}

export function buildEntriesDataset(parsedRows, hasHeader, columnMappings) {
  const dataStart = hasHeader ? 1 : 0;
  const codeCol = Number(
    Object.keys(columnMappings).find((k) => columnMappings[k] === 'code') ?? 0
  );
  const nameCol = Object.keys(columnMappings).find((k) => columnMappings[k] === 'name');
  const noteCol = Object.keys(columnMappings).find((k) => columnMappings[k] === 'note');

  return parsedRows.slice(dataStart).map((row, idx) => {
    const res = parseEntry(
      row[codeCol] || '',
      nameCol !== undefined ? row[Number(nameCol)] : '',
      noteCol !== undefined ? row[Number(noteCol)] : ''
    );
    return { index: idx + 1, ...res };
  });
}
