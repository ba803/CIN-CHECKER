import Papa from 'papaparse';
import { parseEntry } from './cinParser.js';

function expandSpaceSeparatedLines(lines) {
  const expanded = [];
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    // Skip single-token lines or lines that form one valid CIN/LLPIN when spaces are removed
    const tokens = trimmed.split(/\s+/);
    if (tokens.length < 2 || parseEntry(trimmed).parts !== null) {
      expanded.push(trimmed);
      continue;
    }

    const validCount = tokens.filter((t) => parseEntry(t).parts !== null).length;
    const allCodeLike = tokens.every((t) => /^[A-Za-z0-9-]+$/.test(t));
    const othersLookLikeCodes = tokens.every(
      (t) => parseEntry(t).parts !== null || (/^[A-Za-z0-9-]+$/.test(t) && /[\d-]/.test(t))
    );

    if (validCount >= 2 || (validCount >= 1 && allCodeLike && othersLookLikeCodes)) {
      expanded.push(...tokens);
    } else {
      expanded.push(trimmed);
    }
  }
  return expanded;
}

export function parseRawText(text, delimiterMode = 'auto') {
  const rawLines = String(text ?? '')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n');

  const emptyCount = rawLines.filter((l) => l.trim() === '').length;
  const nonEmptyLines = rawLines.filter((l) => l.trim() !== '');
  const nonEmptyText = nonEmptyLines.join('\n');

  if (!nonEmptyText) {
    return { rows: [], emptyCount, maxCols: 1 };
  }

  if (delimiterMode === 'newline') {
    const rows = nonEmptyLines.map((line) => [line.trim()]);
    return { rows, emptyCount, maxCols: 1 };
  }

  // If lines have no commas or tabs, check for space-separated CINs/LLPINs on a line
  if (delimiterMode === 'auto' && !nonEmptyLines.some((l) => l.includes(',') || l.includes('\t'))) {
    const rows = expandSpaceSeparatedLines(nonEmptyLines).map((item) => [item]);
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

  // If multiple columns contain real CINs/LLPINs (e.g. "CIN1,CIN2" pasted on one line),
  // flatten into one entry per row so every comma-separated code gets checked.
  if (maxCols > 1 && (delimiterMode === 'auto' || delimiterMode === 'comma')) {
    const colHasCode = new Set();
    for (const row of rows) {
      row.forEach((cell, colIdx) => {
        if (cell && parseEntry(cell).parts !== null) {
          colHasCode.add(colIdx);
        }
      });
    }
    if (colHasCode.size >= 2) {
      const flattened = rows
        .flatMap((row) => row.filter((cell) => cell !== ''))
        .map((cell) => [cell]);
      return { rows: flattened, emptyCount, maxCols: 1 };
    }
  }

  const normalized = rows.map((r) => {
    const copy = [...r];
    while (copy.length < maxCols) copy.push('');
    return copy;
  });

  return { rows: normalized, emptyCount, maxCols };
}

const SINGLE_COL_HEADER_RE = /^(cin|llpin|cin\s*\/?\s*llpin|llpin\s*\/?\s*cin|code|id|identifier|number|reg\.?\s*no\.?|registration\s*number|company\s*code|entity\s*id)$/i;

export function detectColumnMappings(parsedRows, hasHeader) {
  if (!parsedRows || parsedRows.length === 0) return { 0: 'code' };

  const maxCols = parsedRows[0].length;
  const mappings = {};
  const dataStart = hasHeader ? 1 : 0;
  const sampleRows = parsedRows.slice(dataStart, dataStart + 50);

  // First pass: map columns by header labels when available
  for (let i = 0; i < maxCols; i++) {
    const header = hasHeader ? (parsedRows[0][i] || '').toLowerCase() : '';
    if (header.includes('cin') || header.includes('llpin') || header.includes('code')) {
      mappings[i] = !Object.values(mappings).includes('code') ? 'code' : 'ignore';
    } else if (header.includes('name') || header.includes('company') || header.includes('entity')) {
      mappings[i] = 'name';
    } else if (header.includes('note') || header.includes('remark') || header.includes('comment')) {
      mappings[i] = 'note';
    } else {
      mappings[i] = 'ignore';
    }
  }

  // Second pass: if no header named the code column (or multi-column without headers),
  // scan actual cell values to find the column containing the most real CINs/LLPINs
  if (!Object.values(mappings).includes('code')) {
    let bestCol = 0;
    let bestHits = 0;
    for (let i = 0; i < maxCols; i++) {
      let hits = 0;
      for (const row of sampleRows) {
        const res = parseEntry(row[i] || '');
        if (res.parts !== null) hits++;
      }
      if (hits > bestHits) {
        bestHits = hits;
        bestCol = i;
      }
    }
    mappings[bestCol] = 'code';
  }

  return mappings;
}

export function autoDetectHeader(parsedRows) {
  if (!parsedRows || parsedRows.length <= 1) return false;
  const firstRow = parsedRows[0].map((c) => String(c ?? '').trim());
  const firstCell = firstRow[0] || '';

  // Never treat a row containing a real CIN or LLPIN as a header
  if (firstRow.some((cell) => cell && parseEntry(cell).parts !== null)) {
    return false;
  }

  if (firstRow.length === 1) {
    return SINGLE_COL_HEADER_RE.test(firstCell);
  }

  const headerKeywords = ['cin', 'llpin', 'code', 'company', 'name', 'note', 'remark', 'entity'];
  return firstRow.some((cell) => {
    const low = cell.toLowerCase();
    return SINGLE_COL_HEADER_RE.test(cell) || headerKeywords.some((kw) => low.includes(kw));
  });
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
