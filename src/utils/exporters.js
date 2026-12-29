import * as XLSX from 'xlsx';
import { normalizeNull } from './cinParser.js';

function csvCell(val) {
  const str = String(val ?? '');
  return `"${str.replace(/"/g, '""')}"`;
}

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function todayStamp() {
  return new Date().toISOString().slice(0, 10);
}

export function exportToCsv(entries, cols) {
  const headers = ['#', ...cols.map((c) => c.label), 'Reference Name', 'Note'];
  const csvRows = [headers.map(csvCell).join(',')];

  entries.forEach((r) => {
    csvRows.push(
      [
        r.index,
        ...cols.map((c) => normalizeNull(r[c.key])),
        normalizeNull(r.refName),
        normalizeNull(r.refNote),
      ]
        .map(csvCell)
        .join(',')
    );
  });

  const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
  triggerDownload(blob, `FileSure_CIN_Entries_${todayStamp()}.csv`);
}

export function exportToExcel(entries, cols) {
  const rows = entries.map((r) => {
    const obj = { '#': r.index };
    cols.forEach((c) => {
      obj[c.label] = normalizeNull(r[c.key]);
    });
    obj['Reference Name'] = normalizeNull(r.refName);
    obj['Note'] = normalizeNull(r.refNote);
    return obj;
  });

  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'CIN Entries');
  XLSX.writeFile(wb, `FileSure_CIN_Entries_${todayStamp()}.xlsx`);
}

export function exportToJson(entries, cols) {
  const payload = entries.map((r) => {
    const obj = { index: r.index };
    cols.forEach((c) => {
      obj[c.key] = normalizeNull(r[c.key]);
    });
    obj.refName = normalizeNull(r.refName);
    obj.refNote = normalizeNull(r.refNote);
    return obj;
  });

  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8;',
  });
  triggerDownload(blob, `FileSure_CIN_Entries_${todayStamp()}.json`);
}

export function exportToTsv(entries, cols) {
  const headers = ['#', ...cols.map((c) => c.label), 'Reference Name', 'Note'];
  const tsvRows = [headers.join('\t')];

  entries.forEach((r) => {
    tsvRows.push(
      [
        r.index,
        ...cols.map((c) => normalizeNull(r[c.key])),
        normalizeNull(r.refName),
        normalizeNull(r.refNote),
      ].join('\t')
    );
  });

  const blob = new Blob([tsvRows.join('\n')], {
    type: 'text/tab-separated-values;charset=utf-8;',
  });
  triggerDownload(blob, `FileSure_CIN_Entries_${todayStamp()}.tsv`);
}

export async function copyTextToClipboard(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }
  const temp = document.createElement('textarea');
  temp.value = text;
  document.body.appendChild(temp);
  temp.select();
  document.execCommand('copy');
  document.body.removeChild(temp);
  return true;
}

export async function copyTableToClipboard(entries, cols) {
  const headers = ['#', ...cols.map((c) => c.label)];
  const tsvRows = [headers.join('\t')];
  entries.forEach((r) => {
    tsvRows.push([r.index, ...cols.map((c) => normalizeNull(r[c.key]))].join('\t'));
  });
  return copyTextToClipboard(tsvRows.join('\n'));
}
