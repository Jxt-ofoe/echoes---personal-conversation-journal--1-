
import { GoogleGenAI } from "@google/genai";
import { JournalEntry } from "../types";

export const getConversationReflection = async (entry: JournalEntry): Promise<string> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found");
  }

  const ai = new GoogleGenAI({ apiKey });
  
  const prompt = `
    I am journaling a conversation for personal growth. Please provide a brief, empathetic reflection (2-3 sentences max) based on this dialogue.
    
    Person I spoke to: ${entry.person}
    What I said: "${entry.myWords}"
    What they said: "${entry.theirWords}"
    
    Focus on the emotional tone and potential insights from this interaction. Keep it private, warm, and supportive.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        temperature: 0.7,
        topP: 0.9,
      }
    });

    return response.text?.trim() || "Unable to generate reflection at this time.";
  } catch (error) {
    console.error("Gemini reflection error:", error);
    return "Reflections are currently unavailable. Focusing on the memory is what matters most.";
  }
};
