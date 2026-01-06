import { GoogleGenAI, Type } from "@google/genai";
import { ProgrammingLanguage, AIExplanation, Challenge, ChallengeValidation, Flashcard } from "./types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });

export const explainCode = async (code: string, language: ProgrammingLanguage): Promise<AIExplanation> => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Explain the following ${language} code for a student. Break it down simply. 
    Code:
    ${code}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          meaning: { type: Type.STRING },
          tips: { type: Type.ARRAY, items: { type: Type.STRING } },
          complexity: { type: Type.STRING }
        },
        required: ["meaning", "tips", "complexity"]
      }
    }
  });
  return JSON.parse(response.text || "{}") as AIExplanation;
};

export const generateFlashcards = async (topic: string, language: ProgrammingLanguage): Promise<Flashcard[]> => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Create 5 study flashcards for "${topic}" in ${language}.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            front: { type: Type.STRING },
            back: { type: Type.STRING }
          },
          required: ["front", "back"]
        }
      }
    }
  });
  return (JSON.parse(response.text || "[]") as any[]).map((c, i) => ({
    id: `card-${Date.now()}-${i}`,
    ...c,
    isFlipped: false
  }));
};

export const completeCode = async (code: string, language: ProgrammingLanguage): Promise<string> => {
  const response = await ai.models.generateContent({
    model: "gemini-3-pro-preview",
    contents: `Continue the following ${language} code. Provide ONLY code. No markdown.
    Current Code:
    ${code}`,
  });
  return response.text || "";
};

export const generateChallenge = async (topic: string, language: ProgrammingLanguage): Promise<Challenge> => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Generate a coding challenge for a student in ${language} about "${topic}". 
    
    CRITICAL INSTRUCTIONS:
    1. instructions: A clear, concise task description.
    2. codeWithBlanks: A functional code snippet where 2-3 logical steps are replaced by the string "??_MISSING_LOGIC_??". 
    Ensure the code is valid syntax except for these placeholders.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          instructions: { type: Type.STRING },
          codeWithBlanks: { type: Type.STRING }
        },
        required: ["instructions", "codeWithBlanks"]
      }
    }
  });
  return JSON.parse(response.text || "{}") as Challenge;
};

export const validateChallenge = async (userCode: string, language: ProgrammingLanguage): Promise<ChallengeValidation> => {
  const response = await ai.models.generateContent({
    model: "gemini-3-pro-preview",
    contents: `A student has completed a logic challenge in ${language}. 
    Review their code for functional correctness and logical efficiency.
    
    Student Code:
    ${userCode}`,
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
  return JSON.parse(response.text || "{}") as ChallengeValidation;
};

export const generateRoadmap = async (goal: string): Promise<string[]> => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Create a 5-step learning roadmap for: "${goal}".`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: { type: Type.STRING }
      }
    }
  });
  return JSON.parse(response.text || "[]");
};