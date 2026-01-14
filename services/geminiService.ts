
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function analyzeData(data: string, context: string) {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Context: You are an AI assistant for the ITI Tracker System. 
      Action: ${context}
      Data to analyze: ${data}
      Instructions: Provide a professional, concise summary or insight. If requested for reports, format as clear markdown.`,
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Failed to get AI insights. Please check API configuration.";
  }
}
