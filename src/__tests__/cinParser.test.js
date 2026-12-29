import { describe, it, expect } from 'vitest';
import { getRowIssues, normalizeNull, parseEntry } from '../utils/cinParser.js';

describe('normalizeNull', () => {
  it('converts empty, dash, N/A, and null strings to "null"', () => {
    expect(normalizeNull('')).toBe('null');
    expect(normalizeNull('   ')).toBe('null');
    expect(normalizeNull('—')).toBe('null');
    expect(normalizeNull('-')).toBe('null');
    expect(normalizeNull('N/A')).toBe('null');
    expect(normalizeNull('null')).toBe('null');
    expect(normalizeNull(null)).toBe('null');
    expect(normalizeNull(undefined)).toBe('null');
  });

  it('trims valid strings', () => {
    expect(normalizeNull('  Maharashtra  ')).toBe('Maharashtra');
  });
});

describe('parseEntry', () => {
  it('parses a valid unlisted 21-char CIN', () => {
    const res = parseEntry('U72900KA2021PTC148520', 'Scopanda Tech Pvt Ltd', 'Active');
    expect(res.displayCode).toBe('U72900KA2021PTC148520');
    expect(res.entityType).toBe('Company (CIN)');
    expect(res.listingStatus).toBe('Unlisted');
    expect(res.state).toBe('Karnataka (KA)');
    expect(res.incorpYear).toBe('2021');
    expect(res.classification).toBe('Private Limited (PTC)');
    expect(res.parts).toMatchObject({
      kind: 'CIN',
      listing: 'U',
      nic: '72900',
      stateCode: 'KA',
      yearStr: '2021',
      classCode: 'PTC',
      regNo: '148520',
    });
  });

  it('parses a valid listed 21-char CIN', () => {
    const res = parseEntry('l17110mh1973plc019786');
    expect(res.listingStatus).toBe('Listed');
    expect(res.state).toBe('Maharashtra (MH)');
    expect(res.classification).toBe('Public Limited (PLC)');
  });

  it('parses LLPIN with and without hyphen', () => {
    const withHyphen = parseEntry('AAB-1234');
    const withoutHyphen = parseEntry('aac5678');

    expect(withHyphen.displayCode).toBe('AAB-1234');
    expect(withHyphen.entityType).toBe('LLP (LLPIN)');
    expect(withHyphen.listingStatus).toBe('Unlisted (LLP)');
    expect(withHyphen.classification).toBe('Limited Liability Partnership');

    expect(withoutHyphen.displayCode).toBe('AAC-5678');
    expect(withoutHyphen.entityType).toBe('LLP (LLPIN)');
  });

  it('falls back to raw state/class codes when unknown', () => {
    const res = parseEntry('L99999XX2025PLC000001');
    expect(res.state).toBe('XX');
    expect(res.parts.stateName).toBe('null');
  });

  it('marks unparsed codes with null metadata while preserving cleaned input', () => {
    const res = parseEntry('invalid123');
    expect(res.displayCode).toBe('INVALID123');
    expect(res.entityType).toBe('null');
    expect(res.parts).toBeNull();
  });

  it('handles empty input as all null', () => {
    const res = parseEntry('');
    expect(res.displayCode).toBe('null');
    expect(res.entityType).toBe('null');
    expect(res.parts).toBeNull();
  });
});

describe('getRowIssues', () => {
  it('marks valid CIN and LLPIN as not bad', () => {
    expect(getRowIssues(parseEntry('L17110MH1973PLC019786')).isBad).toBe(false);
    expect(getRowIssues(parseEntry('AAB-1234')).isBad).toBe(false);
  });

  it('flags invalid codes, unknown state, unknown class, bad year, and zero serial', () => {
    expect(getRowIssues(parseEntry('INVALID123')).isBad).toBe(true);
    expect(getRowIssues(parseEntry('')).isBad).toBe(true);
    expect(getRowIssues(parseEntry('L99999XX2025PLC000001'))).toMatchObject({ isBad: true, badState: true });
    expect(getRowIssues(parseEntry('U72900KA2021XYZ148520'))).toMatchObject({ isBad: true, badClass: true });
    expect(getRowIssues(parseEntry('U72900KA2099PTC148520'))).toMatchObject({ isBad: true, badYear: true });
    expect(getRowIssues(parseEntry('U72900KA2021PTC000000'))).toMatchObject({ isBad: true, badCode: true });
    expect(getRowIssues(parseEntry('AAB-0000'))).toMatchObject({ isBad: true, badCode: true });
  });
});
