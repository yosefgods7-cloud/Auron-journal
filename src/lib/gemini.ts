import { GoogleGenAI } from '@google/genai';

// Lazily initialize gemini client
let aiClient: GoogleGenAI | null = null;

export function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error('GEMINI_API_KEY environment variable is required');
    }
    aiClient = new GoogleGenAI({ apiKey: key });
  }
  return aiClient;
}

export async function analyzeTrades(tradesData: string): Promise<string> {
  const ai = getGeminiClient();
  const response = await ai.models.generateContent({
    model: 'gemini-3.1-pro-preview',
    contents: `You are an elite Prop Firm Risk Manager and Trading Psychologist. 
Analyze the following trade data and give high-level, extremely action-oriented advice to improve Win Rate, Profit Factor, and mental performance.
Use markdown for formatting. Be concise but deep.

Trade Data:
${tradesData}`,
    config: {
      temperature: 0.7,
    }
  });

  return response.text || 'Could not generate analysis.';
}
