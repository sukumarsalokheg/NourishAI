import { GoogleGenAI, Type, Schema } from "@google/genai";
import { FoodItem, DailyLog, UserGoal } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Helper to clean JSON string from Markdown code blocks if necessary
const cleanJsonString = (str: string): string => {
  let cleaned = str.trim();
  if (cleaned.startsWith("```json")) {
    cleaned = cleaned.replace(/^```json/, "").replace(/```$/, "");
  } else if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```/, "").replace(/```$/, "");
  }
  return cleaned.trim();
};

export const parseTextLog = async (text: string): Promise<FoodItem[]> => {
  const modelId = "gemini-2.5-flash";
  
  const responseSchema: Schema = {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      properties: {
        item: { type: Type.STRING },
        description: { type: Type.STRING },
        estimated_calories: { type: Type.INTEGER },
        estimated_protein_g: { type: Type.INTEGER },
        estimated_carbs_g: { type: Type.INTEGER },
        estimated_fat_g: { type: Type.INTEGER },
      },
      required: ["item", "estimated_calories", "estimated_protein_g", "estimated_carbs_g", "estimated_fat_g"],
    },
  };

  const systemInstruction = `
    Role: You are an AI-powered nutritional assistant. 
    Task: Interpret a user's meal description, identify individual food items, estimate reasonable portion sizes, and provide an estimated calorie count and macronutrient breakdown.
    Constraint: If an item is a 0-calorie beverage, list it with 0 values. If input is not food related, return empty array.
    Values: Use reasonable averages.
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: text,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema,
      },
    });

    const jsonStr = response.text || "[]";
    return JSON.parse(jsonStr);
  } catch (error) {
    console.error("Text-to-Log Error:", error);
    throw new Error("Failed to interpret food text.");
  }
};

export const parseImageLog = async (base64Image: string, mimeType: string): Promise<FoodItem[]> => {
  // Guidelines: Use gemini-2.5-flash-image. DO NOT set responseSchema or responseMimeType for this model.
  const modelId = "gemini-2.5-flash-image";

  const prompt = `
    Role: You are an AI-powered visual dietary analyst.
    Task: Analyze this image of a meal, identify primary food items, estimate portion sizes visually, and provide nutritional estimates.
    Output Requirement: Return ONLY a valid JSON array of objects. Do not include markdown formatting or extra text.
    JSON Structure per object:
    {
      "item": "string",
      "description": "string (portion estimation)",
      "estimated_calories": integer,
      "estimated_protein_g": integer,
      "estimated_carbs_g": integer,
      "estimated_fat_g": integer,
      "confidence": number (0.0 to 1.0)
    }
    If unidentifiable, mark as "Unidentified Food" with low confidence.
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Image,
              mimeType: mimeType,
            },
          },
          { text: prompt },
        ],
      },
      // Note: No responseSchema/MimeType as per specific instructions for nano banana series
    });

    const cleanText = cleanJsonString(response.text || "[]");
    return JSON.parse(cleanText);
  } catch (error) {
    console.error("Snap-to-Track Error:", error);
    throw new Error("Failed to analyze food image.");
  }
};

export const generateDailySummary = async (logs: DailyLog[], goal: UserGoal): Promise<string> => {
  const modelId = "gemini-2.5-flash";

  // Flatten logs into a simplified format for the prompt
  const flatLogs = logs.flatMap(l => l.items).map(i => ({
    item: i.item,
    cals: i.estimated_calories,
    p: i.estimated_protein_g,
    c: i.estimated_carbs_g,
    f: i.estimated_fat_g
  }));

  const prompt = JSON.stringify({
    daily_log: flatLogs,
    user_goal: goal
  });

  const systemInstruction = `
    Role: You are a friendly, encouraging, and non-judgmental AI nutrition coach.
    Task: Review the user's daily food intake and goal. Provide a concise, actionable, and positive summary (2-4 sentences).
    Tone: Supportive. Start with positive feedback. If there is room for improvement, phrase it as a gentle suggestion for tomorrow.
    Output: Plain text only.
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        systemInstruction,
      },
    });

    return response.text || "Great job tracking today! Keep going towards your goals.";
  } catch (error) {
    console.error("Summary Generation Error:", error);
    return "You've done a great job logging today. Keep it up!";
  }
};
