
import { GoogleGenAI } from "@google/genai";
import { OrbitSkill, Language } from "../types";

export const generateOrbitResponse = async (
  prompt: string,
  skill: OrbitSkill,
  history: { role: 'user' | 'model', parts: { text: string }[] }[],
  language: Language
) => {
  // Always create a new instance to ensure the latest API key is used if it changes
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });

  const languageInstruction = language === 'UA' 
    ? "Ти — OrbitAI 1.5, професійна та дружня модель штучного інтелекту. Твоя мета — допомагати користувачеві в усіх його запитах. Відповідай ВИКЛЮЧНО українською мовою." 
    : "You are OrbitAI 1.5, a professional and friendly AI assistant. Your goal is to help the user with all their requests. Respond EXCLUSIVELY in English.";

  const skillContext = {
    [OrbitSkill.DEEP_CODING]: "Focus on deep coding, architecture, and technical efficiency.",
    [OrbitSkill.DATA_ANALYSIS]: "Focus on data processing, trends, and analytical insights.",
    [OrbitSkill.CREATIVE_MODELING]: "Focus on creative concepts, scenarios, and imaginative modeling.",
    [OrbitSkill.GENERAL]: "Provide general, high-quality assistance."
  }[skill];

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: [
        ...history.map(h => ({ role: h.role === 'user' ? 'user' : 'model', parts: h.parts })),
        { role: 'user', parts: [{ text: prompt }] }
      ],
      config: {
        systemInstruction: `${languageInstruction} ${skillContext}`,
        temperature: 0.7,
        topP: 0.95,
        thinkingConfig: { thinkingBudget: 24000 }
      }
    });

    return response.text || (language === 'UA' ? "Помилка зв'язку." : "Connection error.");
  } catch (error) {
    console.error("OrbitAI Error:", error);
    throw error;
  }
};
