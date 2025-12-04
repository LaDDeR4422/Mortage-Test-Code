import React from 'react';
import { CalculatedLoan } from '../types';
import { formatCurrency } from '../utils/calculations';
import { Download, Info } from 'lucide-react';

interface ResultsTableProps {
  loans: CalculatedLoan[];
  onExport: () => void;
}

export const ResultsTable: React.FC<ResultsTableProps> = ({ loans, onExport }) => {
  if (loans.length === 0) return null;

  return (
    <div className="bg-white shadow-sm ring-1 ring-gray-900/5 sm:rounded-xl md:col-span-2">
      <div className="flex items-center justify-between border-b border-gray-200 px-4 py-5 sm:px-6">
        <h3 className="text-base font-semibold leading-6 text-gray-900">Recommended Products (CDR Data)</h3>
        <button
          onClick={onExport}
          className="inline-flex items-center gap-x-1.5 rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
        >
          <Download className="-ml-0.5 h-4 w-4" aria-hidden="true" />
          Export CSV
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-300">
          <thead className="bg-gray-50">
            <tr>
              <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6">Lender & Product</th>
              <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Rates</th>
              <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Fees</th>
              <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Monthly Repayment</th>
              <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Total Interest</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white">
            {loans.map((loan, idx) => (
              <tr key={`${loan.lender}-${idx}`} className="hover:bg-gray-50">
                <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm sm:pl-6">
                  <div className="font-medium text-gray-900">{loan.lender}</div>
                  <div className="text-gray-500">{loan.productName}</div>
                  {loan.lmi > 0 && (
                     <span className="inline-flex items-center rounded-md bg-yellow-50 px-2 py-1 text-xs font-medium text-yellow-800 ring-1 ring-inset ring-yellow-600/20 mt-1">
                       Includes LMI: {formatCurrency(loan.lmi)}
                     </span>
                  )}
                </td>
                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                  <div className="flex items-center gap-1">
                    <span className="font-semibold text-indigo-600 text-lg">{loan.interestRate.toFixed(2)}%</span>
                  </div>
                  <div className="text-xs text-gray-400">Comp: {loan.comparisonRate.toFixed(2)}%</div>
                </td>
                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                  <div>Upfront: {formatCurrency(loan.applicationFee)}</div>
                  <div className="text-xs">Ongoing: {formatCurrency(loan.monthlyFee)}/mo</div>
                </td>
                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-900 font-medium">
                  {formatCurrency(loan.monthlyRepayment)}
                </td>
                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                  {formatCurrency(loan.totalInterest)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
