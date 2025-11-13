import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { SYSTEM_INSTRUCTION } from '../constants';
import type { GroundingChunk } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

export async function callGeminiApi(prompt: string, language: string): Promise<{ text: string, groundingChunks: GroundingChunk[] }> {
  const model = 'gemini-2.5-flash';

  const response: GenerateContentResponse = await ai.models.generateContent({
    model: model,
    contents: prompt,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION(language),
      temperature: 0.2,
      tools: [{ googleSearch: {} }],
    },
  });

  const text = response.text;
  const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];

  return { text, groundingChunks };
}