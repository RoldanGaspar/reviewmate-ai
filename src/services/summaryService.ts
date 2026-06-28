import { Summary } from "../types";

export const summaryService = {
  generateSummary: async (
    noteId: string, 
    content: string
  ): Promise<Summary> => {
    // TODO: Integrate with AI API (OpenAI, Grok, Claude, etc.)
    throw new Error("Not implemented yet");
  },

  getSummary: async (noteId: string): Promise<Summary | null> => {
    // TODO: Fetch from your backend
    return null;
  },
};