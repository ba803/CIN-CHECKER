export const STATE_CODES = {
  MH: 'Maharashtra', MR: 'Maharashtra (Mumbai-II)', ME: 'Maharashtra (Nagpur)',
  KA: 'Karnataka', TN: 'Tamil Nadu', DL: 'Delhi', DC: 'Delhi (Delhi-II)',
  GJ: 'Gujarat', TS: 'Telangana', TG: 'Telangana', WB: 'West Bengal',
  UP: 'Uttar Pradesh', UW: 'Uttar Pradesh (Noida)', HR: 'Haryana', RJ: 'Rajasthan', KL: 'Kerala',
  AP: 'Andhra Pradesh', MP: 'Madhya Pradesh', PB: 'Punjab', CH: 'Chandigarh',
  BR: 'Bihar', OR: 'Odisha', OD: 'Odisha', JH: 'Jharkhand', AS: 'Assam',
  UT: 'Uttarakhand', UR: 'Uttarakhand', UK: 'Uttarakhand', UA: 'Uttarakhand',
  GA: 'Goa', CT: 'Chhattisgarh', CG: 'Chhattisgarh',
  HP: 'Himachal Pradesh', JK: 'Jammu & Kashmir', PY: 'Puducherry',
  TR: 'Tripura', MN: 'Manipur', ML: 'Meghalaya', NL: 'Nagaland',
  AR: 'Arunachal Pradesh', MZ: 'Mizoram', SK: 'Sikkim', AN: 'Andaman & Nicobar',
  DN: 'Dadra & Nagar Haveli', DD: 'Daman & Diu', LD: 'Lakshadweep', LA: 'Ladakh',
};

export const COMPANY_CLASSES = {
  PTC: 'Private Limited',
  PLC: 'Public Limited',
  FTC: 'Foreign Company Subsidiary',
  OPC: 'One Person Company',
  GOI: 'Government of India',
  SGC: 'State Govt. Company',
  NPL: 'Section 8 / Not for Profit',
  GAP: 'Guarantee & Association (Public)',
  GAT: 'Guarantee & Association (Private)',
  ULT: 'Unlimited Company (Private)',
  ULL: 'Unlimited Company (Public)',
  FLC: 'Financial Lease Company (Public)',
};

export const COLUMN_DEFS = [
  { key: 'displayCode', colId: 'inputCode', sortKey: 'displayCode', label: 'Input Code', isCode: true },
  { key: 'entityType', colId: 'entityType', sortKey: 'entityType', label: 'Entity Type', isCode: false },
  { key: 'listingStatus', colId: 'listingStatus', sortKey: 'listingStatus', label: 'Listing Status', isCode: false },
  { key: 'state', colId: 'state', sortKey: 'state', label: 'State', isCode: false },
  { key: 'incorpYear', colId: 'incorpYear', sortKey: 'incorpYear', label: 'Incorp. Year', isCode: false },
  { key: 'classification', colId: 'classification', sortKey: 'classification', label: 'Company Classification', isCode: false },
];

export const STEPS = [
  { id: 1, label: 'Upload' },
  { id: 2, label: 'Sheet Selection' },
  { id: 3, label: 'Review Entries' },
];

export const SAMPLE_DATA = `CIN / LLPIN,Company Name,Note
U72900KA2021PTC148520,Scopanda Tech Pvt Ltd,Active sample
L17110MH1973PLC019786,Clarice Textiles Ltd,Listed example
U74999TN2019FTC131245,ComDocks India,Foreign subsidiary
AAB-1234,Group 3 Advisors LLP,LLP with hyphen
AAC5678,Nuvo Partners LLP,LLP without hyphen
U85110DL2020NPL365412,SeedStage Foundation,Section 8 org
U72200GJ2022OPC129874,SoloCode Ventures OPC,One Person Co.
U45200TS2018PTC123456,Deccan Infra Pvt Ltd,Telangana ROC
L99999XX2025PLC000001,Unknown State Corp,Invalid state code
U12345DL2020,Short Code Ltd,Incomplete CIN
INVALID123,Bad Entry Co,Unrecognized format
,Empty Row Co,Missing code`;
