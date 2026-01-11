import { GoogleGenAI, Type, Chat, Modality } from "@google/genai";
import { ExplanationMode, DifficultyLevel, AnalysisResult, Category, BoundingBox } from "../types";

// Always use named parameter for apiKey and directly reference process.env.API_KEY
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

let activeChat: Chat | null = null;

export const analyzeScreenshot = async (
  base64Image: string,
  mode: ExplanationMode,
  difficulty: DifficultyLevel,
  language: string,
  selection?: BoundingBox | null
): Promise<AnalysisResult> => {
  const modelName = 'gemini-3-flash-preview';
  
  const match = base64Image.match(/^data:(image\/[a-z]+);base64,(.+)$/);
  if (!match) throw new Error("Invalid image format");
  const mimeType = match[1];
  const data = match[2];

  const systemInstruction = `
    You are ClearShot AI, an advanced visual intelligence assistant.
    Target User Level: ${difficulty}. 
    - Beginner: No jargon, extra steps.
    - Intermediate: Balanced technicality.
    - Advanced: Technical, concise.

    Focus on ${selection ? 'the specific area selected by coordinates' : 'the entire screenshot'}.
    Always detect mistakes if the content is a problem/homework.
    Provide bounding boxes for key UI elements or text areas (ymin, xmin, ymax, xmax) in normalized 0-1000 coordinates.
    Response must be in ${language}.
  `;

  const prompt = `
    Analyze this screenshot. 
    1. Categorize it (Math, Tech Error, etc.).
    2. Provide a full explanation based on the ${difficulty} difficulty.
    3. Detect sensitive info.
    4. Provide a practice problem similar to what's seen.
    5. Check for low clarity/blur and provide a warning if needed.
    ${selection ? `Focused region (normalized 0-1000): ymin:${selection.ymin}, xmin:${selection.xmin}, ymax:${selection.ymax}, xmax:${selection.xmax}` : ''}
  `;

  const response = await ai.models.generateContent({
    model: modelName,
    contents: {
      parts: [
        { inlineData: { data, mimeType } },
        { text: prompt }
      ]
    },
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: { type: Type.STRING },
          autoSummary: { type: Type.STRING, description: "A one-sentence summary for quick review." },
          meaning: { type: Type.STRING },
          nextSteps: { type: Type.ARRAY, items: { type: Type.STRING } },
          importantAreas: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                label: { type: Type.STRING },
                description: { type: Type.STRING },
                box: {
                  type: Type.OBJECT,
                  properties: {
                    ymin: { type: Type.NUMBER },
                    xmin: { type: Type.NUMBER },
                    ymax: { type: Type.NUMBER },
                    xmax: { type: Type.NUMBER }
                  }
                }
              }
            }
          },
          category: { type: Type.STRING },
          confidence: { type: Type.STRING, enum: ['High', 'Medium', 'Low'] },
          confidenceWarning: { type: Type.STRING },
          detectedSensitiveInfo: { type: Type.ARRAY, items: { type: Type.STRING } },
          mistakeDetection: { type: Type.STRING, description: "Common errors related to this content." },
          practiceProblem: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
              solution: { type: Type.STRING },
              difficulty: { type: Type.STRING }
            }
          }
        },
        required: ["summary", "autoSummary", "meaning", "nextSteps", "category", "confidence"]
      }
    }
  });

  if (!response.text) throw new Error("Analysis failed");
  const result = JSON.parse(response.text) as AnalysisResult;

  activeChat = ai.chats.create({
    model: modelName,
    config: { systemInstruction }
  });
  
  return result;
};

export const generateSpeech = async (text: string): Promise<string> => {
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text: `Say clearly and naturally: ${text}` }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: 'Kore' },
        },
      },
    },
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!base64Audio) throw new Error("TTS generation failed");
  return base64Audio;
};

export const askFollowUp = async (question: string): Promise<string> => {
  if (!activeChat) throw new Error("No active analysis session");
  const response = await activeChat.sendMessage({ message: question });
  // Accessing text content via .text property directly
  return response.text || "I'm sorry, I couldn't process that question.";
};

export const validateSteps = async (steps: string, context: string): Promise<{isCorrect: boolean, feedback: string}> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Context: ${context}\nUser Steps: ${steps}\nValidate these steps. Are they correct? Provide helpful feedback.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          isCorrect: { type: Type.BOOLEAN },
          feedback: { type: Type.STRING }
        },
        required: ["isCorrect", "feedback"]
      }
    }
  });
  // Accessing text output via .text property as per guidelines
  return JSON.parse(response.text || '{"isCorrect":false, "feedback":"Error validating steps."}');
};