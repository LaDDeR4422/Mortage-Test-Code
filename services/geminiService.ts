import { GoogleGenAI, Type } from "@google/genai";
import { LoanFormData, LoanProduct } from '../types';

// Helper to get AI instance
const getAI = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.warn("No API Key found.");
    return null;
  }
  return new GoogleGenAI({ apiKey });
}

const parseResponse = (text: string | undefined): LoanProduct[] => {
  if (!text) return [];
  try {
    return JSON.parse(text) as LoanProduct[];
  } catch (e) {
    console.error("JSON parse error", e);
    return [];
  }
}

// Standard CDR Data (Major Banks & Tier 2)
export const fetchCDRLoans = async (formData: LoanFormData): Promise<LoanProduct[]> => {
  const ai = getAI();
  if (!ai) return [];

  const prompt = `
    Act as an Australian Consumer Data Right (CDR) Mortgage Aggregator.
    Generate a realistic list of 12 to 15 diverse Australian mortgage products available right now.
    
    The customer profile is:
    - Loan Amount: $${formData.loanAmount}
    - Property Value: $${formData.propertyValue}
    - Type: ${formData.borrowerType}
    - Repayment: ${formData.repaymentType}
    - Credit Score: ${formData.creditScore}

    FOCUS on Major Banks (CBA, NAB, Westpac, ANZ) and established Tier-2 lenders (e.g., Macquarie, ING, UBank, Suncorp).
    Ensure the interest rates are realistic for the current Australian economic climate.
    
    Return ONLY a JSON array.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              lender: { type: Type.STRING },
              productName: { type: Type.STRING },
              interestRate: { type: Type.NUMBER, description: "Annual interest rate in percent" },
              comparisonRate: { type: Type.NUMBER, description: "Comparison rate in percent" },
              applicationFee: { type: Type.NUMBER },
              monthlyFee: { type: Type.NUMBER },
              annualFee: { type: Type.NUMBER },
              features: { 
                type: Type.ARRAY, 
                items: { type: Type.STRING } 
              }
            },
            required: ["lender", "productName", "interestRate", "comparisonRate", "applicationFee", "monthlyFee", "annualFee", "features"]
          }
        }
      }
    });

    return parseResponse(response.text);

  } catch (error) {
    console.error("Failed to fetch CDR loans:", error);
    throw error;
  }
};

// Simpology Data (Includes Non-Banks/Specialist)
export const fetchSimpologyLoans = async (formData: LoanFormData): Promise<LoanProduct[]> => {
  // SIMULATION: Randomly fail to demonstrate fallback logic (25% chance of failure)
  if (Math.random() < 0.25) {
     throw new Error("Simpology Gateway Timeout");
  }

  const ai = getAI();
  if (!ai) return [];

  const prompt = `
    Act as Simpology, a mortgage origination platform connecting to non-bank and specialist lenders.
    Generate a realistic list of 10 to 12 mortgage products.
    
    The customer profile is:
    - Loan Amount: $${formData.loanAmount}
    - Property Value: $${formData.propertyValue}
    - Type: ${formData.borrowerType}
    - Repayment: ${formData.repaymentType}
    - Credit Score: ${formData.creditScore}

    HEAVILY FOCUS on Non-Bank Lenders and Specialist Lenders (e.g., Liberty Financial, Pepper Money, La Trobe Financial, Resimac, Bluestone).
    Avoid duplicating major banks if possible, as those are sourced from the CDR feed.
    
    Ensure rates reflect specialist lending premiums if applicable.
    
    Return ONLY a JSON array.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              lender: { type: Type.STRING },
              productName: { type: Type.STRING },
              interestRate: { type: Type.NUMBER, description: "Annual interest rate in percent" },
              comparisonRate: { type: Type.NUMBER, description: "Comparison rate in percent" },
              applicationFee: { type: Type.NUMBER },
              monthlyFee: { type: Type.NUMBER },
              annualFee: { type: Type.NUMBER },
              features: { 
                type: Type.ARRAY, 
                items: { type: Type.STRING } 
              }
            },
            required: ["lender", "productName", "interestRate", "comparisonRate", "applicationFee", "monthlyFee", "annualFee", "features"]
          }
        }
      }
    });

    return parseResponse(response.text);

  } catch (error) {
    console.error("Failed to fetch Simpology loans:", error);
    throw error;
  }
};