import { describe, it, expect } from 'vitest';
import {
  autoDetectHeader,
  buildEntriesDataset,
  detectColumnMappings,
  parseRawText,
} from '../utils/csvParser.js';

describe('csvParser', () => {
  it('auto-finds the CIN/LLPIN column when it is not column 0 and has no header', () => {
    const csv = `Acme Tech Pvt Ltd,U72900UT2021PTC008912,Note A\nBeta Buildcon Pvt Ltd,U45200CT2019PTC009421,Note B`;
    const { rows } = parseRawText(csv);
    const hasHeader = autoDetectHeader(rows);
    expect(hasHeader).toBe(false);
    const mappings = detectColumnMappings(rows, hasHeader);
    expect(mappings[1]).toBe('code');
    const dataset = buildEntriesDataset(rows, hasHeader, mappings);
    expect(dataset[0].state).toBe('Uttarakhand (UT)');
    expect(dataset[1].state).toBe('Chhattisgarh (CT)');
  });

  it('does not eat invalid single-column codes or valid CINs as headers', () => {
    expect(autoDetectHeader(parseRawText('INVALID_ID_123\nAAB-1234').rows)).toBe(false);
    expect(autoDetectHeader(parseRawText('L17110MH1973PLC019786\nAAB-1234').rows)).toBe(false);
    expect(autoDetectHeader(parseRawText('CIN / LLPIN\nL17110MH1973PLC019786').rows)).toBe(true);
  });

  it('splits comma-separated CINs/LLPINs pasted on one line into separate entries', () => {
    const parsed = parseRawText('L22210MH1995PLC084781,L32102KA1945PLC020800');
    expect(parsed.maxCols).toBe(1);
    expect(parsed.rows).toEqual([
      ['L22210MH1995PLC084781'],
      ['L32102KA1945PLC020800'],
    ]);

    const mixed = parseRawText('L22210MH1995PLC084781, AAB-1234, INVALID123');
    expect(mixed.maxCols).toBe(1);
    expect(mixed.rows.length).toBe(3);

    // Multi-column CSV with Company Name in col 2 stays a 2-col table
    const table = parseRawText('L22210MH1995PLC084781,TCS Ltd\nL32102KA1945PLC020800,Wipro Ltd');
    expect(table.maxCols).toBe(2);
    expect(table.rows.length).toBe(2);
  });

  it('splits space-separated CINs/LLPINs while keeping a single spaced CIN together', () => {
    const twoCins = parseRawText('L22210MH1995PLC084781 L32102KA1945PLC020800');
    expect(twoCins.rows).toEqual([
      ['L22210MH1995PLC084781'],
      ['L32102KA1945PLC020800'],
    ]);

    const mixed = parseRawText('L22210MH1995PLC084781   AAB-1234   INVALID123');
    expect(mixed.rows).toEqual([
      ['L22210MH1995PLC084781'],
      ['AAB-1234'],
      ['INVALID123'],
    ]);

    const singleSpaced = parseRawText('L22210 MH 1995 PLC 084781');
    expect(singleSpaced.rows).toEqual([['L22210 MH 1995 PLC 084781']]);
  });
});
