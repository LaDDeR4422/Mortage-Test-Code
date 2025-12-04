import { BorrowerType, RepaymentType, LoanFormData } from './types';

export const DEFAULT_FORM_DATA: LoanFormData = {
  propertyValue: 800000,
  loanAmount: 600000,
  loanTermYears: 30,
  borrowerType: BorrowerType.OWNER_OCCUPIER,
  repaymentType: RepaymentType.PRINCIPAL_AND_INTEREST,
  creditScore: 'Excellent',
  enableSimpology: false,
};

// Simplified LMI rates for estimation (based on LVR tiers)
// These are rough estimates for demonstration purposes.
export const LMI_RATES = [
  { maxLvr: 80, rate: 0 },
  { maxLvr: 85, rate: 0.011 }, // ~1.1%
  { maxLvr: 90, rate: 0.02 },  // ~2.0%
  { maxLvr: 95, rate: 0.035 }, // ~3.5%
];