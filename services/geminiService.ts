import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.API_KEY || '';

// We initialize strictly with the key from env, but handle graceful failure if not set in UI logic.
const ai = new GoogleGenAI({ apiKey });

export const getFinancialAdvice = async (
  contextData: string,
  userPrompt: string
): Promise<string> => {
  if (!apiKey) {
    return "API Key is missing. Please configure process.env.API_KEY to use the Smart Advisor.";
  }

  try {
    const model = 'gemini-2.5-flash';
    const systemInstruction = `You are a helpful financial advisor for the BudgetFlow app. 
    Analyze the provided JSON context of the user's budget (envelopes, transactions, projects). 
    Keep answers concise, encouraging, and actionable. Format with Markdown.`;

    const response = await ai.models.generateContent({
      model,
      contents: [
        { role: 'user', parts: [{ text: `Context: ${contextData}\n\nUser Question: ${userPrompt}` }] }
      ],
      config: {
        systemInstruction,
        temperature: 0.7,
      }
    });

    return response.text || "I couldn't generate advice at this time.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Sorry, I'm having trouble connecting to the financial brain right now.";
  }
};