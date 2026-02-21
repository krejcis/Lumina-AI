import { GoogleGenAI, Chat, GenerateContentResponse } from "@google/genai";

// Ensure API key is available via Vite's import.meta.env
const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
if (!apiKey) {
  console.error("VITE_GEMINI_API_KEY is missing from environment variables. Add it to your .env.local file.");
}

const ai = new GoogleGenAI({ apiKey: apiKey || '' });

/**
 * Edits an image using Gemini 2.5 Flash Image ("Nano Banana").
 * Used for applying styles or refining the visual design.
 */
export const generateRoomDesign = async (
  base64Image: string,
  prompt: string
): Promise<string> => {
  try {
    // Strip header if present to get raw base64
    const cleanBase64 = base64Image.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, '');

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: cleanBase64
            }
          },
          {
            text: prompt
          }
        ]
      }
    });

    // Extract the image from the response
    const candidates = response.candidates;
    if (candidates && candidates.length > 0) {
      const parts = candidates[0].content?.parts;
      if (parts) {
        for (const part of parts) {
          if (part.inlineData?.data) {
            return `data:image/jpeg;base64,${part.inlineData.data}`;
          }
        }
      }
    }

    throw new Error("No image generated");
  } catch (error) {
    console.error("Error generating design:", error);
    throw error;
  }
};

/**
 * Chat with the design assistant using Gemini 3 Pro Preview.
 * Handles Q&A and shopping advice.
 */
let chatSession: Chat | null = null;

export const initializeChat = (systemInstruction: string) => {
  chatSession = ai.chats.create({
    model: 'gemini-3-pro-preview',
    config: {
      systemInstruction: systemInstruction,
    },
  });
};

export const sendMessageToAssistant = async (message: string): Promise<string> => {
  if (!chatSession) {
    initializeChat("You are an expert interior design consultant. Help users find furniture, explain design concepts, and provide shopping advice based on their room designs. Be concise, helpful, and friendly.");
  }

  try {
    const response: GenerateContentResponse = await chatSession!.sendMessage({ message });
    return response.text || "I'm having trouble thinking of a response right now.";
  } catch (error) {
    console.error("Error in chat:", error);
    return "Sorry, I encountered an error while processing your request.";
  }
};
