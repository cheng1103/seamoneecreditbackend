export const LOAN_TYPES = ['personal-loan', 'business-loan', 'car-loan', 'home-loan', 'education-loan'];

export const LOAN_PURPOSES = [
  'home-renovation',
  'debt-consolidation',
  'business-expansion',
  'education',
  'medical',
  'vehicle',
  'other',
];

export const EMPLOYMENT_STATUSES = ['employed', 'self-employed', 'government', 'unemployed', 'retired'];

export const GENDERS = ['male', 'female'];

export const MARITAL_STATUSES = ['single', 'married', 'divorced', 'widowed'];

export const MALAYSIA_STATES = [
  'Johor',
  'Kedah',
  'Kelantan',
  'Melaka',
  'Negeri Sembilan',
  'Pahang',
  'Penang',
  'Perak',
  'Perlis',
  'Sabah',
  'Sarawak',
  'Selangor',
  'Terengganu',
  'Kuala Lumpur',
  'Labuan',
  'Putrajaya',
];

export const LOAN_AMOUNT_RANGES = [
  { min: 0, max: 10000, value: '5000-10000', label: 'RM 5,000 - RM 10,000' },
  { min: 10001, max: 30000, value: '10000-30000', label: 'RM 10,000 - RM 30,000' },
  { min: 30001, max: 50000, value: '30000-50000', label: 'RM 30,000 - RM 50,000' },
  { min: 50001, max: 100000, value: '50000-100000', label: 'RM 50,000 - RM 100,000' },
  { min: 100001, max: Infinity, value: '100000+', label: 'RM 100,000+' },
];

export const LOAN_AMOUNT_RANGE_VALUES = LOAN_AMOUNT_RANGES.map((range) => range.value);
