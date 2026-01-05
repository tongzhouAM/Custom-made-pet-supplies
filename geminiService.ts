
import { GoogleGenAI } from "@google/genai";
import { ArtStyle } from "./types";

const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

const STYLE_PROMPTS: Record<ArtStyle, string> = {
  'oil-painting': "A professional, realistic oil painting portrait. Focused on the head and face, soft dramatic lighting, elegant brushstrokes, minimal artistic neutral background. High art quality.",
  'watercolor': "A delicate and vibrant watercolor illustration. Fluid brushwork, soft color bleeds, artistic paper texture, elegant and airy aesthetic.",
  'anime': "A high-quality studio ghibli inspired anime style illustration. Clean lines, expressive eyes, warm nostalgic lighting, hand-drawn aesthetic, charming character design.",
  'impressionist': "An impressionist style painting. Focus on light and movement, visible dabs of bright color, atmospheric, emotive and painterly.",
  'cyberpunk': "A futuristic cyberpunk aesthetic portrait. Neon lights, high tech details, vibrant synthwave colors, sharp digital art style, glowing accents."
};

export const generatePetArt = async (base64Image: string, type: 'portrait' | 'wallpaper', style: ArtStyle): Promise<string> => {
  const ai = getAI();
  const basePrompt = STYLE_PROMPTS[style];
  
  const compositionPrompt = type === 'portrait' 
    ? "Focused on the pet's face and upper body as a central portrait."
    : "A beautiful aesthetic vertical wallpaper composition featuring this pet. Balanced layout with artistic negative space for mobile screens.";

  const finalPrompt = `${basePrompt} ${compositionPrompt} Ensure the pet's unique features from the photo are preserved.`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        { inlineData: { data: base64Image.split(',')[1], mimeType: 'image/jpeg' } },
        { text: finalPrompt }
      ]
    },
    config: {
      imageConfig: {
        aspectRatio: type === 'portrait' ? "1:1" : "9:16"
      }
    }
  });

  const part = response.candidates?.[0]?.content?.parts.find(p => p.inlineData);
  if (!part?.inlineData) throw new Error("Failed to generate image");
  
  return `data:image/png;base64,${part.inlineData.data}`;
};

export const generateProductMockup = async (petArtBase64: string, productType: string): Promise<string> => {
  const ai = getAI();
  const productName = productType === 'bowl' ? 'premium ceramic pet food bowl' : productType === 'water_bowl' ? 'premium ceramic pet water bowl' : 'high-quality pet feeding mat';
  
  const prompt = `A professional studio product photograph of a clean white ${productName} sitting on a minimalist wooden surface. The provided artistic pet portrait should be cleanly and perfectly printed on the center of the ${productName}. Realistic textures, soft natural lighting, premium lifestyle feel.`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        { inlineData: { data: petArtBase64.split(',')[1], mimeType: 'image/png' } },
        { text: prompt }
      ]
    },
    config: {
      imageConfig: {
        aspectRatio: "4:3"
      }
    }
  });

  const part = response.candidates?.[0]?.content?.parts.find(p => p.inlineData);
  if (!part?.inlineData) throw new Error("Failed to generate mockup");
  
  return `data:image/png;base64,${part.inlineData.data}`;
};
