import React from 'react';
import { LoanFormData } from '../types';
import { calculateLVR, calculateLMI, formatCurrency } from '../utils/calculations';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

interface SummaryCardProps {
  formData: LoanFormData;
}

export const SummaryCard: React.FC<SummaryCardProps> = ({ formData }) => {
  const lvr = calculateLVR(formData.loanAmount, formData.propertyValue);
  const lmi = calculateLMI(formData.loanAmount, lvr);
  const equity = formData.propertyValue - formData.loanAmount;
  
  const data = [
    { name: 'Loan', value: formData.loanAmount, color: '#4F46E5' }, // Indigo 600
    { name: 'Equity', value: equity > 0 ? equity : 0, color: '#E5E7EB' }, // Gray 200
  ];

  if (lmi > 0) {
      data.push({ name: 'LMI', value: lmi, color: '#F59E0B' }); // Amber 500
  }

  const isHighRisk = lvr > 90;
  const isMediumRisk = lvr > 80;

  return (
    <div className="bg-white shadow-sm ring-1 ring-gray-900/5 sm:rounded-xl p-6">
      <h3 className="text-base font-semibold leading-6 text-gray-900 mb-4">Loan Structure</h3>
      
      <div className="h-48 w-full mb-4">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={40}
              outerRadius={60}
              paddingAngle={5}
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip formatter={(value: number) => formatCurrency(value)} />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <dl className="divide-y divide-gray-100">
        <div className="px-2 py-3 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
          <dt className="text-sm font-medium leading-6 text-gray-900">LVR</dt>
          <dd className={`mt-1 text-sm leading-6 sm:col-span-2 sm:mt-0 font-bold ${isHighRisk ? 'text-red-600' : isMediumRisk ? 'text-amber-600' : 'text-green-600'}`}>
            {lvr.toFixed(2)}%
          </dd>
        </div>
        <div className="px-2 py-3 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
          <dt className="text-sm font-medium leading-6 text-gray-900">Est. LMI</dt>
          <dd className="mt-1 text-sm leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
            {lmi > 0 ? formatCurrency(lmi) : 'N/A'}
          </dd>
        </div>
        <div className="px-2 py-3 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
          <dt className="text-sm font-medium leading-6 text-gray-900">Borrower</dt>
          <dd className="mt-1 text-sm leading-6 text-gray-700 sm:col-span-2 sm:mt-0">{formData.borrowerType}</dd>
        </div>
      </dl>
      
      {lvr > 95 && (
        <div className="mt-4 rounded-md bg-red-50 p-4">
          <div className="flex">
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">High LVR Warning</h3>
              <div className="mt-2 text-sm text-red-700">
                <p>Loans above 95% LVR are rarely approved. Consider increasing deposit.</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
