import { GoogleGenAI, Type } from "@google/genai";
import { TreeTheme } from "../types";

const processEnvApiKey = process.env.API_KEY;

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const generateTreeTheme = async (prompt: string): Promise<TreeTheme> => {
  if (!processEnvApiKey) {
    throw new Error("API Key is missing.");
  }

  const ai = new GoogleGenAI({ apiKey: processEnvApiKey });

  const systemInstruction = `
    You are a visual design artist and a poet. 
    Your job is to generate a color palette and a short, magical greeting for a Christmas Tree visualization based on the user's input.
    The colors should be hex codes.
    The 'starColor' should be the brightest, most vibrant color.
    The 'colors' array should contain 3-5 complementary colors for the tree particles.
    The 'greeting' should be poetic, short (max 15 words), and match the mood.
  `;

  let lastError: any;
  const maxRetries = 3;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `Create a theme based on this mood: "${prompt}"`,
        config: {
          systemInstruction: systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING, description: "A creative name for the theme" },
              colors: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Array of hex color codes for the tree body"
              },
              starColor: { type: Type.STRING, description: "Hex color code for the star" },
              greeting: { type: Type.STRING, description: "A short poetic greeting" }
            },
            required: ["name", "colors", "starColor", "greeting"]
          }
        }
      });

      const text = response.text;
      if (!text) throw new Error("No response from Gemini");

      return JSON.parse(text) as TreeTheme;
    } catch (error: any) {
      lastError = error;
      
      const errorMessage = error.message || '';
      // Detect hard quota limits. If quota is exhausted, retrying won't help.
      const isQuotaExhausted = errorMessage.includes('quota') || errorMessage.includes('RESOURCE_EXHAUSTED');
      
      if (isQuotaExhausted) {
        console.warn("Gemini Quota Exceeded. Stopping retries to switch to offline mode immediately.");
        throw error;
      }

      console.warn(`Gemini API attempt ${attempt + 1} failed:`, error);
      
      // Retry on standard 429 (Rate Limit) or 5xx (Server Error)
      const isRateLimit = errorMessage.includes('429') || error.status === 429 || error.code === 429;
      const isServerSide = error.status >= 500;

      if (isRateLimit || isServerSide) {
        if (attempt < maxRetries - 1) {
          // Exponential backoff: 1000ms, 2000ms, 4000ms
          const waitTime = 1000 * Math.pow(2, attempt);
          await delay(waitTime);
          continue;
        }
      } else {
        // If it's a client error (e.g. 400 Bad Request) or unknown, do not retry
        throw error;
      }
    }
  }

  throw lastError;
};