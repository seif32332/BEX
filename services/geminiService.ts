import { GoogleGenAI } from "@google/genai";
import type { ChatMessage } from "../types";

if (!process.env.API_KEY) {
    console.error("API_KEY environment variable not set.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

export const generatePostSuggestion = async (topic: string): Promise<string> => {
  try {
    const prompt = `
      You are an expert content creator for a professional Arab social network called Bex.
      Your audience consists of entrepreneurs, investors, and business leaders in the Middle East.
      Your tone should be professional, inspiring, and engaging.
      Write a social media post about the following topic: "${topic}".
      The post should be in Arabic.
      Include relevant hashtags.
      Do not include a placeholder for an image or any meta-text. Just provide the post content.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        temperature: 0.7,
        topP: 1,
        topK: 1,
        maxOutputTokens: 2048,
        thinkingConfig: { thinkingBudget: 0 } // Disable thinking for faster response
      },
    });

    return response.text.trim();
  } catch (error) {
    console.error("Error generating post suggestion:", error);
    return "حدث خطأ أثناء إنشاء الاقتراح. يرجى المحاولة مرة أخرى.";
  }
};

export const generateAgentResponse = async (
  systemInstruction: string,
  history: ChatMessage[],
  currentUserId: string
): Promise<string> => {
  try {
    // Filter out image messages and map to Gemini's Content format
    const contents = history
      .filter(msg => msg.type === 'text')
      .map(msg => ({
        role: msg.author.id === currentUserId ? 'user' : 'model',
        parts: [{ text: msg.content }],
      }));

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: contents,
      config: {
        systemInstruction: systemInstruction,
      },
    });

    return response.text.trim();
  } catch (error) {
    console.error("Error generating AI agent response:", error);
    return "عذراً، لا أستطيع الرد الآن. يرجى المحاولة لاحقاً.";
  }
};