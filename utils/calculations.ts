import { LMI_RATES } from '../constants';
import { LoanProduct, CalculatedLoan, LoanFormData } from '../types';

export const calculateLVR = (loanAmount: number, propertyValue: number): number => {
  if (propertyValue === 0) return 0;
  return (loanAmount / propertyValue) * 100;
};

export const calculateLMI = (loanAmount: number, lvr: number): number => {
  if (lvr <= 80) return 0;
  
  // Find the tier
  const tier = LMI_RATES.find(r => lvr <= r.maxLvr);
  const rate = tier ? tier.rate : 0.045; // Default high rate if > 95% (though usually declined)
  
  return loanAmount * rate;
};

export const calculatePMT = (ratePerPeriod: number, numPeriods: number, presentValue: number): number => {
  if (ratePerPeriod === 0) return presentValue / numPeriods;
  return (
    (presentValue * ratePerPeriod) /
    (1 - Math.pow(1 + ratePerPeriod, -numPeriods))
  );
};

export const processLoanProduct = (product: LoanProduct, formData: LoanFormData): CalculatedLoan => {
  const { loanAmount, loanTermYears, propertyValue } = formData;
  const lvr = calculateLVR(loanAmount, propertyValue);
  const lmi = calculateLMI(loanAmount, lvr);
  
  const totalLoanPrincipal = loanAmount + lmi; // LMI is often capitalized into the loan
  const monthlyRate = product.interestRate / 100 / 12;
  const numPayments = loanTermYears * 12;

  const monthlyRepayment = calculatePMT(monthlyRate, numPayments, totalLoanPrincipal);
  const totalRepayments = monthlyRepayment * numPayments;
  
  // Add fees to total cost
  const totalFees = 
    product.applicationFee + 
    (product.monthlyFee * numPayments) + 
    (product.annualFee * loanTermYears);

  const totalCost = totalRepayments + totalFees;
  const totalInterest = totalRepayments - totalLoanPrincipal;

  return {
    ...product,
    monthlyRepayment,
    totalInterest,
    totalCost,
    lmi,
    lvr
  };
};

export const formatCurrency = (val: number) => {
  return new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD' }).format(val);
};

export const exportToCSV = (loans: CalculatedLoan[]) => {
  const headers = [
    'Lender', 
    'Product', 
    'Interest Rate', 
    'Comparison Rate', 
    'LVR',
    'LMI',
    'Monthly Repayment', 
    'Total Interest', 
    'Total Cost (over term)'
  ];

  const rows = loans.map(loan => [
    loan.lender,
    loan.productName,
    `${loan.interestRate}%`,
    `${loan.comparisonRate}%`,
    `${loan.lvr.toFixed(2)}%`,
    loan.lmi.toFixed(2),
    loan.monthlyRepayment.toFixed(2),
    loan.totalInterest.toFixed(2),
    loan.totalCost.toFixed(2)
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.join(','))
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', 'mortgage_comparison.csv');
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
