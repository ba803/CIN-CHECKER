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
});
