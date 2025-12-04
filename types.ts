export enum BorrowerType {
  OWNER_OCCUPIER = 'Owner Occupier',
  INVESTOR = 'Investor',
}

export enum RepaymentType {
  PRINCIPAL_AND_INTEREST = 'Principal & Interest',
  INTEREST_ONLY = 'Interest Only',
}

export interface LoanFormData {
  propertyValue: number;
  loanAmount: number;
  loanTermYears: number;
  borrowerType: BorrowerType;
  repaymentType: RepaymentType;
  creditScore: 'Excellent' | 'Good' | 'Average';
  enableSimpology: boolean;
}

export interface LoanProduct {
  lender: string;
  productName: string;
  interestRate: number; // Percentage
  comparisonRate: number; // Percentage
  applicationFee: number;
  monthlyFee: number;
  annualFee: number;
  features: string[];
}

export interface CalculatedLoan extends LoanProduct {
  monthlyRepayment: number;
  totalInterest: number;
  totalCost: number;
  lmi: number;
  lvr: number;
}