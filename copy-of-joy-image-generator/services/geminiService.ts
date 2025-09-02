
import { GoogleGenAI, Modality } from "@google/genai";
import { AspectRatio } from "../types";

const fileToBase64 = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve((reader.result as string).split(',')[1]);
    reader.onerror = (error) => reject(error);
  });

interface GenerateImageParams {
  prompt: string;
  files: File[];
  aspectRatio: AspectRatio;
}

interface GenerateVideoParams {
  prompt: string;
  file: File;
  onProgress: (message: string) => void;
}

// Ensure API_KEY is available. Do not modify this line.
const API_KEY = process.env.API_KEY;
if (!API_KEY) {
  // In a real app, you might want to handle this more gracefully.
  // For this context, we assume it's always provided.
  console.warn("API_KEY is not set. The application will not work.");
}
const ai = new GoogleGenAI({ apiKey: API_KEY });

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const generateVideo = async ({ prompt, file, onProgress }: GenerateVideoParams): Promise<string> => {
    try {
        onProgress('Po ngarkohet imazhi...');
        const imageBase64 = await fileToBase64(file);

        onProgress('Po fillon gjenerimi i videos...');
        let operation = await ai.models.generateVideos({
            model: 'veo-2.0-generate-001',
            prompt: prompt,
            image: {
                imageBytes: imageBase64,
                mimeType: file.type,
            },
            config: {
                numberOfVideos: 1,
            }
        });

        onProgress('Videoja po përgatitet... Kjo mund të zgjasë disa minuta.');
        while (!operation.done) {
            await sleep(10000); // Wait 10 seconds before checking status
            onProgress('Po kontrollohet statusi i videos...');
            operation = await ai.operations.getVideosOperation({ operation: operation });
        }

        onProgress('Videoja u gjenerua me sukses! Po shkarkohet...');
        const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
        if (!downloadLink) {
            throw new Error("Gjenerimi i videos përfundoi, por nuk u gjet linku i shkarkimit.");
        }
        
        // The response.body contains the MP4 bytes. You must append an API key when fetching from the download link.
        const response = await fetch(`${downloadLink}&key=${API_KEY}`);
        if (!response.ok) {
            throw new Error(`Dështoi shkarkimi i videos: ${response.statusText}`);
        }

        const videoBlob = await response.blob();
        return URL.createObjectURL(videoBlob);

    } catch (error: any) {
        console.error('Error calling Video Generation API:', error);
        const message = error.toString().includes('API key not valid') 
          ? 'Çelësi API nuk është i vlefshëm. Ju lutem kontrolloni konfigurimin tuaj.' 
          : `Ndodhi një gabim: ${error.message}`;
        throw new Error(message);
    }
};

export const generateImage = async ({ prompt, files, aspectRatio }: GenerateImageParams): Promise<string> => {
  try {
    if (files.length === 0) {
      // Text-to-image generation
      const response = await ai.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt: prompt,
        config: {
          numberOfImages: 1,
          outputMimeType: 'image/jpeg',
          aspectRatio: aspectRatio,
        },
      });

      if (response.generatedImages && response.generatedImages.length > 0) {
        const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
        return `data:image/jpeg;base64,${base64ImageBytes}`;
      } else {
        throw new Error('Gjenerimi i imazhit dështoi. Asnjë imazh nuk u kthye. Kjo mund të ndodhë për shkak të rregullave të sigurisë. Ju lutem provoni një përshkrim tjetër.');
      }
    } else {
      // Image editing / generation with image context
      const imageParts = await Promise.all(
        files.map(async (file) => ({
          inlineData: {
            data: await fileToBase64(file),
            mimeType: file.type,
          },
        }))
      );
      
      const textPart = { text: prompt };
      const parts = [...imageParts, textPart];

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image-preview',
        contents: { parts: parts },
        config: {
          responseModalities: [Modality.IMAGE, Modality.TEXT],
        },
      });

      const imagePart = response.candidates?.[0]?.content?.parts?.find(part => part.inlineData);

      if (imagePart && imagePart.inlineData) {
        const base64ImageBytes: string = imagePart.inlineData.data;
        const mimeType = imagePart.inlineData.mimeType;
        return `data:${mimeType};base64,${base64ImageBytes}`;
      } else {
        throw new Error('Redaktimi i imazhit dështoi. Modeli nuk ktheu një imazh. Kjo mund të ndodhë për shkak të rregullave të sigurisë. Ju lutem provoni një përshkrim tjetër ose imazhe të tjera.');
      }
    }
  } catch (error: any) {
    console.error('Error calling Gemini API:', error);
    // Provide a more user-friendly error message
    const message = error.toString().includes('API key not valid') 
      ? 'Çelësi API nuk është i vlefshëm. Ju lutem kontrolloni konfigurimin tuaj.' 
      : `Ndodhi një gabim: ${error.message}`;
    throw new Error(message);
  }
};