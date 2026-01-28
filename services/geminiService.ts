
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Uses Gemini to suggest a logical filename for the merged PDF 
 * based on the titles of the constituent files.
 */
export const suggestMergedFileName = async (fileNames: string[]): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `I am merging these PDF files: ${fileNames.join(', ')}. 
      Based on these names, suggest one concise, professional, and descriptive 
      filename for the final merged PDF. Return only the filename without extension or extra text.`,
      config: {
        temperature: 0.7,
        topP: 0.95,
        maxOutputTokens: 50,
      }
    });

    const suggestion = response.text?.trim() || 'merged_document';
    // Sanitize the filename
    return suggestion.replace(/[^a-z0-9\-_ ]/gi, '').replace(/\s+/g, '_').toLowerCase();
  } catch (error) {
    console.error('Gemini failed to suggest a name:', error);
    return 'merged_document';
  }
};

/**
 * Analyzes the context of the files to provide a brief summary of what's being merged.
 */
export const summarizeMergeContent = async (fileNames: string[]): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Explain what kind of document is being created by merging: ${fileNames.join(', ')}. 
      Provide a one-sentence summary.`,
      config: {
        temperature: 0.5,
      }
    });
    return response.text?.trim() || '';
  } catch (error) {
    return '';
  }
};
