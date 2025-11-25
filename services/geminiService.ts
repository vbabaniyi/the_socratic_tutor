import { GoogleGenAI, Chat } from "@google/genai";
import { SYSTEM_INSTRUCTION } from "../constants";

let ai: GoogleGenAI | null = null;
let chatSession: Chat | null = null;

// Initialize the API client
export const initializeGenAI = () => {
  if (!process.env.API_KEY) {
    console.error("API_KEY is missing from environment variables.");
    return;
  }
  ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
};

// Start a new chat session
export const startChatSession = () => {
  if (!ai) initializeGenAI();
  if (!ai) throw new Error("Failed to initialize GoogleGenAI");

  chatSession = ai.chats.create({
    model: 'gemini-2.5-flash', // Using 2.5 flash for speed and quality
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      temperature: 0.7, // Balanced for creativity in questioning but consistency in rules
    },
  });

  return chatSession;
};

// Send a message and get a stream
export const sendMessageStream = async (message: string) => {
  if (!chatSession) {
    startChatSession();
  }
  if (!chatSession) throw new Error("Chat session not initialized");

  try {
    const result = await chatSession.sendMessageStream({ message });
    return result;
  } catch (error) {
    console.error("Error sending message:", error);
    throw error;
  }
};

// Reset session
export const resetSession = () => {
  chatSession = null;
  return startChatSession();
};