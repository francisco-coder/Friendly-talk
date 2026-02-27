import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY || "" });

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface Feedback {
  rating: 'Average' | 'Good' | 'Excellent';
  correction?: string;
  explanation: string;
}

export async function getNextQuestion(topic: string, history: ChatMessage[]) {
  const model = "gemini-3-flash-preview";
  const prompt = `You are an English tutor. The topic is "${topic}". 
  Based on the conversation history, ask the user a natural, engaging question to keep the practice going.
  Keep it friendly and encouraging.
  
  History:
  ${history.map(m => `${m.role}: ${m.text}`).join('\n')}
  
  Next question:`;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
  });

  return response.text || "Could you tell me more about that?";
}

export async function getSuggestions(topic: string, lastQuestion: string) {
  const model = "gemini-3-flash-preview";
  const prompt = `You are an English tutor. The topic is "${topic}".
  The last question asked was: "${lastQuestion}"
  Provide 3 alternative ways the user could respond to this question.
  Vary the style: one casual, one formal/detailed, and one polite.
  Return the suggestions as a JSON array of strings.
  
  Format: ["suggestion 1", "suggestion 2", "suggestion 3"]`;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
    }
  });

  try {
    return JSON.parse(response.text || "[]") as string[];
  } catch (e) {
    return ["I'm not sure, could you help me?", "That's a great question!", "Let me think about that."];
  }
}

export async function evaluateResponse(topic: string, question: string, userResponse: string): Promise<Feedback> {
  const model = "gemini-3-flash-preview";
  const prompt = `You are an English tutor. Evaluate the user's response to the question: "${question}" in the context of "${topic}".
  
  User response: "${userResponse}"
  
  Provide:
  1. A rating: "Average", "Good", or "Excellent".
  2. A corrected version of their sentence if there are errors (if it's already perfect, leave it empty).
  3. A short, encouraging explanation of why you gave that rating and how they can improve.
  
  Return as JSON.
  Format: { "rating": "...", "correction": "...", "explanation": "..." }`;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
    }
  });

  try {
    return JSON.parse(response.text || "{}") as Feedback;
  } catch (e) {
    return {
      rating: 'Good',
      explanation: "Great job practicing! Keep it up.",
    };
  }
}

export async function generateCustomTopic(description: string) {
  const model = "gemini-3-flash-preview";
  const prompt = `The user wants to practice English with this scenario: "${description}".
  Generate a short, catchy name for this topic and a brief description.
  Return as JSON.
  Format: { "name": "...", "description": "..." }`;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
    }
  });

  try {
    return JSON.parse(response.text || "{}") as { name: string; description: string };
  } catch (e) {
    return { name: "Custom Practice", description: "Your personalized English practice scenario." };
  }
}
