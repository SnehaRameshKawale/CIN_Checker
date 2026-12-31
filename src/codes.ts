// Reference tables only. To support a new code, add one line here.

/** Characters 7-8. These identify the Registrar of Companies, so one state can have several. */
export const STATE_CODES: Record<string, string> = {
  AN: 'Andaman and Nicobar Islands', AP: 'Andhra Pradesh', AR: 'Arunachal Pradesh',
  AS: 'Assam', BR: 'Bihar', CH: 'Chandigarh', CT: 'Chhattisgarh', CG: 'Chhattisgarh',
  DD: 'Daman and Diu', DN: 'Dadra and Nagar Haveli', DL: 'Delhi', DC: 'Delhi',
  GA: 'Goa', GJ: 'Gujarat', HP: 'Himachal Pradesh', HR: 'Haryana', JH: 'Jharkhand',
  JK: 'Jammu and Kashmir', KA: 'Karnataka', KL: 'Kerala', LA: 'Ladakh', LH: 'Ladakh',
  LD: 'Lakshadweep', MH: 'Maharashtra', PN: 'Maharashtra', MR: 'Maharashtra',
  ME: 'Maharashtra', ML: 'Meghalaya', MN: 'Manipur', MP: 'Madhya Pradesh', MZ: 'Mizoram',
  NL: 'Nagaland', OD: 'Odisha', OR: 'Odisha', PB: 'Punjab', PY: 'Puducherry',
  RJ: 'Rajasthan', SK: 'Sikkim', TN: 'Tamil Nadu', TZ: 'Tamil Nadu', TG: 'Telangana',
  TS: 'Telangana', TR: 'Tripura', UP: 'Uttar Pradesh', UW: 'Uttar Pradesh',
  UK: 'Uttarakhand', UR: 'Uttarakhand', UT: 'Uttarakhand', WB: 'West Bengal', WR: 'West Bengal',
};

/** Codes reported as in use only for incorporations from 16 February 2026. */
export const NEW_2026_CODES = ['DC', 'MR', 'ME', 'UW', 'WR'];

/** Characters 13-15. */
export const COMPANY_TYPES: Record<string, string> = {
  PTC: 'Private limited company',
  PLC: 'Public limited company',
  OPC: 'One Person Company',
  GOI: 'Union Government company',
  SGC: 'State Government company',
  NPL: 'Not-for-profit company (Section 8)',
  FTC: 'Private company, subsidiary of a foreign company',
  FLC: 'Financial lease company (public)',
  GAP: 'Public company, guarantee or association',
  GAT: 'Private company, guarantee or association',
  ULL: 'Public company with unlimited liability',
  ULT: 'Private company with unlimited liability',
};
