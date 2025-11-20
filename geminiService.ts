import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Generates a cartoon image of the specified animal using Gemini.
 */
export const generateAnimalImage = async (animalName: string): Promise<string> => {
  try {
    const prompt = `A cute, colorful, 2d vector cartoon illustration of a ${animalName}. Minimalist style, isolated on a plain white background. High quality, suitable for children's education.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          { text: prompt }
        ]
      }
    });

    // Iterate through parts to find the image
    const parts = response.candidates?.[0]?.content?.parts;
    if (parts) {
      for (const part of parts) {
        if (part.inlineData && part.inlineData.data) {
          const base64Data = part.inlineData.data;
          // Determine mime type (usually png for gemini images, but good to be safe if provided, otherwise default)
          const mimeType = part.inlineData.mimeType || 'image/png';
          return `data:${mimeType};base64,${base64Data}`;
        }
      }
    }
    
    throw new Error("No image data found in response");

  } catch (error) {
    console.error("Error generating image:", error);
    // Fallback to a placeholder if generation fails (e.g., network issue or quota)
    // Using a deterministic placeholder based on name length to vary it slightly or just a static error image
    return `https://placehold.co/600x600/orange/white?text=${animalName}`; 
  }
};
