import React, { useState } from 'react';
import { DEFAULT_FORM_DATA } from './constants';
import { LoanFormData, CalculatedLoan, BorrowerType, RepaymentType, LoanProduct } from './types';
import { processLoanProduct, exportToCSV } from './utils/calculations';
import { fetchCDRLoans, fetchSimpologyLoans } from './services/geminiService';
import { InputGroup } from './components/InputGroup';
import { ResultsTable } from './components/ResultsTable';
import { SummaryCard } from './components/SummaryCard';
import { BuildingLibraryIcon, CalculatorIcon, ArrowPathIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';

function App() {
  const [formData, setFormData] = useState<LoanFormData>(DEFAULT_FORM_DATA);
  const [loans, setLoans] = useState<CalculatedLoan[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [simpologyUnavailable, setSimpologyUnavailable] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { id, value, type } = e.target;
    
    // Handle checkbox separately
    if (type === 'checkbox') {
       const checked = (e.target as HTMLInputElement).checked;
       setFormData(prev => ({ ...prev, [id]: checked }));
       return;
    }

    setFormData(prev => ({
      ...prev,
      [id]: type === 'number' ? parseFloat(value) || 0 : value
    }));
  };

  const handleSearch = async () => {
    setLoading(true);
    setError(null);
    setSimpologyUnavailable(false);
    
    try {
      // 1. Always start the CDR fetch
      const cdrPromise = fetchCDRLoans(formData);
      
      // 2. Conditionally start Simpology fetch
      let simpologyPromise: Promise<LoanProduct[]> = Promise.resolve([]);
      
      if (formData.enableSimpology) {
        simpologyPromise = fetchSimpologyLoans(formData).catch(err => {
           console.warn("Simpology service unavailable, falling back to CDR only.", err);
           setSimpologyUnavailable(true);
           return []; // Return empty array on failure so Promise.all doesn't fail entirely
        });
      }

      // 3. Wait for results
      const [cdrLoans, simpologyLoans] = await Promise.all([cdrPromise, simpologyPromise]);

      // 4. Merge results (Show all found loans)
      const allRawLoans = [...cdrLoans, ...simpologyLoans];

      // 5. Deduplicate based on Lender + Product Name to avoid identical entries
      const uniqueLoansMap = new Map();
      allRawLoans.forEach(loan => {
        const key = `${loan.lender}-${loan.productName}`;
        if (!uniqueLoansMap.has(key)) {
          uniqueLoansMap.set(key, loan);
        }
      });
      const uniqueLoans = Array.from(uniqueLoansMap.values()) as LoanProduct[];

      // 6. Calculate specifics for this user
      const calculated = uniqueLoans.map(p => processLoanProduct(p, formData));
      
      // 7. Sort by total cost
      calculated.sort((a, b) => a.totalCost - b.totalCost);
      
      setLoans(calculated);

      if (uniqueLoans.length === 0) {
        setError("No loans could be retrieved from any source. Please try again.");
      }

    } catch (err) {
      setError("Unable to retrieve market data. Please verify API key or try again later.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      <header className="bg-indigo-900 text-white shadow-lg sticky top-0 z-10">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BuildingLibraryIcon className="h-8 w-8 text-indigo-300" />
            <div>
              <h1 className="text-2xl font-bold tracking-tight">AusMortgage Pro</h1>
              <p className="text-xs text-indigo-200">CDR Accredited Broker Tool</p>
            </div>
          </div>
          <div className="text-right text-sm text-indigo-200 hidden sm:block">
             Professional Use Only
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column: Controls */}
          <div className="space-y-6">
            <div className="bg-white shadow-sm ring-1 ring-gray-900/5 sm:rounded-xl p-6">
              <h2 className="text-lg font-semibold leading-7 text-gray-900 flex items-center gap-2 mb-6">
                <CalculatorIcon className="h-5 w-5 text-gray-500" />
                Loan Parameters
              </h2>
              
              <div className="space-y-5">
                <InputGroup
                  label="Property Value"
                  id="propertyValue"
                  type="number"
                  prefix="$"
                  value={formData.propertyValue}
                  onChange={handleInputChange}
                />

                <InputGroup
                  label="Loan Amount"
                  id="loanAmount"
                  type="number"
                  prefix="$"
                  value={formData.loanAmount}
                  onChange={handleInputChange}
                />
                
                <div className="grid grid-cols-2 gap-4">
                  <InputGroup
                    label="Term (Years)"
                    id="loanTermYears"
                    type="number"
                    value={formData.loanTermYears}
                    onChange={handleInputChange}
                  />
                  <InputGroup
                    label="Credit Score"
                    id="creditScore"
                    value={formData.creditScore}
                    options={['Excellent', 'Good', 'Average']}
                    onChange={handleInputChange}
                  />
                </div>

                <InputGroup
                  label="Borrower Type"
                  id="borrowerType"
                  value={formData.borrowerType}
                  options={Object.values(BorrowerType)}
                  onChange={handleInputChange}
                />

                <InputGroup
                  label="Repayment Type"
                  id="repaymentType"
                  value={formData.repaymentType}
                  options={Object.values(RepaymentType)}
                  onChange={handleInputChange}
                />

                <div className="border-t border-gray-100 pt-4 mt-2">
                   <InputGroup
                      label="Enable Simpology (Non-Bank Lenders)"
                      id="enableSimpology"
                      type="checkbox"
                      value="" 
                      checked={formData.enableSimpology}
                      onChange={handleInputChange}
                   />
                </div>

                <button
                  onClick={handleSearch}
                  disabled={loading}
                  className="w-full flex items-center justify-center rounded-md bg-indigo-600 px-3 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                  {loading ? (
                    <>
                      <ArrowPathIcon className="h-4 w-4 animate-spin mr-2" />
                      Retrieving Data...
                    </>
                  ) : (
                    'Find Best Loans'
                  )}
                </button>
              </div>
            </div>

            <SummaryCard formData={formData} />
          </div>

          {/* Right Column: Results */}
          <div className="lg:col-span-2 space-y-6">
             {error && (
               <div className="rounded-md bg-red-50 p-4">
                 <div className="flex">
                   <div className="ml-3">
                     <h3 className="text-sm font-medium text-red-800">Error</h3>
                     <div className="mt-2 text-sm text-red-700">{error}</div>
                   </div>
                 </div>
               </div>
             )}
             
             {/* Simpology Fallback Banner */}
             {simpologyUnavailable && (
                <div className="rounded-md bg-amber-50 p-4 shadow-sm ring-1 ring-amber-900/10">
                  <div className="flex">
                    <div className="flex-shrink-0">
                      <ExclamationTriangleIcon className="h-5 w-5 text-amber-400" aria-hidden="true" />
                    </div>
                    <div className="ml-3">
                      <h3 className="text-sm font-medium text-amber-800">Simpology Integration Unavailable</h3>
                      <div className="mt-2 text-sm text-amber-700">
                        <p>Non-bank rates temporarily unavailable. Showing standard CDR results (Banks only).</p>
                      </div>
                    </div>
                  </div>
                </div>
             )}

             {!loading && loans.length === 0 && !error && (
               <div className="text-center py-24 bg-white rounded-xl shadow-sm ring-1 ring-gray-900/5">
                 <CalculatorIcon className="mx-auto h-12 w-12 text-gray-300" />
                 <h3 className="mt-2 text-sm font-semibold text-gray-900">No loans generated yet</h3>
                 <p className="mt-1 text-sm text-gray-500">Enter details and click "Find Best Loans" to simulate CDR data retrieval.</p>
               </div>
             )}

             <ResultsTable 
                loans={loans} 
                onExport={() => exportToCSV(loans)} 
             />
          </div>
        </div>
      </main>

      <footer className="mt-12 border-t border-gray-200 py-6 text-center text-xs text-gray-500">
        <p>&copy; 2024 AusMortgage Pro. All calculations are estimates. This tool uses AI-simulated CDR data for demonstration purposes only.</p>
        <p>LMI is calculated based on standard industry tiers and may vary by lender.</p>
      </footer>
    </div>
  );
}

export default App;