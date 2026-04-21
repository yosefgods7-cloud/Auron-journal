import { GoogleGenAI } from '@google/genai';
import { useAppStore } from './store';

// Lazily initialize gemini client
let aiClient: GoogleGenAI | null = null;
let currentKey: string | null = null;

export function getGeminiClient(): GoogleGenAI {
  const userKey = useAppStore.getState().userApiKey;
  const envKey = process.env.GEMINI_API_KEY;
  const activeKey = userKey || envKey;
  
  if (!activeKey) {
    throw new Error('No Gemini API key found. Please add it in settings or .env file.');
  }

  // Re-initialize if key changed
  if (!aiClient || currentKey !== activeKey) {
    aiClient = new GoogleGenAI({ apiKey: activeKey });
    currentKey = activeKey;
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
