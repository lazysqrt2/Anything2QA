import { ModelSettings } from '../types';

export interface DocumentSummary {
  title: string;
  summary: string;
  keyPoints: string[];
}

export const generateDocumentSummary = async (
  text: string,
  modelSettings: ModelSettings['summary']
): Promise<DocumentSummary> => {
  const { apiKey, baseUrl, model } = modelSettings;

  // Truncate text if it's too long
  const MAX_CHARS = 15000;
  const truncatedText = text.length > MAX_CHARS ? text.substring(0, MAX_CHARS) + "..." : text;

  const systemPrompt = `You are an expert document analyzer.
  Your task is to analyze the provided document content and generate a structured summary.

  Output Rules:
  1. Return ONLY valid JSON. No markdown formatting.
  2. Structure the JSON exactly as follows:
  {
    "title": "A concise title for the document",
    "summary": "A comprehensive 2-3 sentence summary of the document's main content",
    "keyPoints": ["Key point 1", "Key point 2", "Key point 3", "Key point 4", "Key point 5"]
  }
  3. Extract the 5 most important key points from the document.
  4. The summary should capture the essence of the document.
  `;

  const userPrompt = `Please analyze the following document content:\n\n${truncatedText}`;

  try {
    const response = await fetch(`${baseUrl}/v1/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        temperature: 0.3,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error?.message || `Summary API Error: ${response.statusText}`);
    }

    const data = await response.json();
    const content = data.choices[0]?.message?.content;

    if (!content) {
      throw new Error('No content received from AI for summary');
    }

    // Sanitize content
    const jsonString = content.replace(/```json/g, '').replace(/```/g, '').trim();

    try {
      const summaryData: DocumentSummary = JSON.parse(jsonString);

      // Basic validation
      if (!summaryData.title || !summaryData.summary || !Array.isArray(summaryData.keyPoints)) {
        throw new Error('Invalid summary structure');
      }

      return summaryData;
    } catch (parseError) {
      console.error("Failed to parse summary JSON:", jsonString);
      throw new Error('Failed to parse AI summary response as JSON');
    }

  } catch (error) {
    console.error('Document Summary Failed:', error);
    throw error;
  }
};