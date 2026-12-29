import { STATE_CODES, COMPANY_CLASSES } from '../constants/rocCodes.js';

export function normalizeNull(val) {
  const s = String(val ?? '').trim();
  if (!s || s === '—' || s.toUpperCase() === 'NULL' || s.toUpperCase() === 'N/A' || s === '-') {
    return 'null';
  }
  return s;
}

export function parseEntry(rawCode, refName = '', refNote = '') {
  const cleaned = String(rawCode ?? '').trim().toUpperCase().replace(/\s+/g, '');

  if (!cleaned || cleaned === 'NULL' || cleaned === 'N/A' || cleaned === '-') {
    return {
      displayCode: 'null',
      entityType: 'null',
      listingStatus: 'null',
      state: 'null',
      incorpYear: 'null',
      classification: 'null',
      parts: null,
      refName: normalizeNull(refName),
      refNote: normalizeNull(refNote),
    };
  }

  // Parse LLPIN structure (e.g. AAB-1234 or AAB1234)
  const llpMatch = cleaned.match(/^([A-Z]{3})-?(\d{4})$/);
  if (llpMatch) {
    const normalized = `${llpMatch[1]}-${llpMatch[2]}`;
    return {
      displayCode: normalized,
      entityType: 'LLP (LLPIN)',
      listingStatus: 'Unlisted (LLP)',
      state: 'null',
      incorpYear: 'null',
      classification: 'Limited Liability Partnership',
      parts: {
        kind: 'LLPIN',
        letters: llpMatch[1],
        digits: llpMatch[2],
      },
      refName: normalizeNull(refName),
      refNote: normalizeNull(refNote),
    };
  }

  // Parse 21-char CIN structure
  const cinMatch = cleaned.match(/^([LU])(\d{5})([A-Z]{2})(\d{4})([A-Z]{3})(\d{6})$/);
  if (cinMatch) {
    const [, listing, nic, stateCode, yearStr, classCode, regNo] = cinMatch;
    const stateName = STATE_CODES[stateCode] || null;
    const className = COMPANY_CLASSES[classCode] || null;
    return {
      displayCode: cleaned,
      entityType: 'Company (CIN)',
      listingStatus: listing === 'L' ? 'Listed' : 'Unlisted',
      state: stateName ? `${stateName} (${stateCode})` : stateCode,
      incorpYear: yearStr,
      classification: className ? `${className} (${classCode})` : classCode,
      parts: {
        kind: 'CIN',
        listing,
        nic,
        stateCode,
        stateName: stateName || 'null',
        yearStr,
        classCode,
        className: className || 'null',
        regNo,
      },
      refName: normalizeNull(refName),
      refNote: normalizeNull(refNote),
    };
  }

  // Unparsed raw entry: keep Input Code and set unavailable columns to "null"
  return {
    displayCode: cleaned,
    entityType: 'null',
    listingStatus: 'null',
    state: 'null',
    incorpYear: 'null',
    classification: 'null',
    parts: null,
    refName: normalizeNull(refName),
    refNote: normalizeNull(refNote),
  };
}
