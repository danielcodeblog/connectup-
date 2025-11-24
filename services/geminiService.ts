import { GoogleGenAI } from "@google/genai";

// Initialize with a mock key check or safe fallback if env is missing for demo purposes
// In a real app, strict process.env.API_KEY usage is required.
const apiKey = process.env.API_KEY || 'DEMO_KEY'; 

export const analyzePitchDeck = async (pitchText: string): Promise<string> => {
  if (apiKey === 'DEMO_KEY') {
    // Return mock response if no key is present to prevent crashing in preview
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(`**AI Analysis:**\n\n1. **Strengths:** Strong clarity on the problem-solution fit. The market size estimation seems grounded in realistic bottom-up analysis.\n\n2. **Weaknesses:** The go-to-market strategy lacks specificity on channel partnerships.\n\n3. **Recommendation:** Emphasize the unique technical moat in the 'Competition' slide.`);
      }, 1500);
    });
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Analyze this startup pitch summary and provide 3 brief bullet points of feedback (Strengths, Weaknesses, Improvements) for an investor audience:\n\n${pitchText}`,
    });
    
    return response.text || "Analysis failed.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Error generating analysis. Please check API configuration.";
  }
};