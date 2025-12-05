import { AppSettings, GenerationParams, QuizData } from '../types';

export const generateQuizFromText = async (
  text: string,
  settings: AppSettings,
  params: GenerationParams
): Promise<QuizData> => {
  const { apiKey, baseUrl, model } = settings;
  const { difficulty, questionCount, language } = params;

  // Truncate text if it's too long (rough character limit to avoid token overflow)
  const MAX_CHARS = 15000;
  const truncatedText = text.length > MAX_CHARS ? text.substring(0, MAX_CHARS) + "..." : text;

  const systemPrompt = `You are an expert educational content generator.
  Your task is to analyze the provided text content and generate a multiple-choice quiz.

  Output Rules:
  1. Return ONLY valid JSON. No markdown formatting (like \`\`\`json).
  2. Structure the JSON exactly as follows:
  {
    "title": "A short, catchy title for the quiz based on content",
    "summary": "A 1-sentence summary of the topic",
    "questions": [
      {
        "id": 1,
        "question": "The question text",
        "options": ["Option A", "Option B", "Option C", "Option D"],
        "correctAnswerIndex": 0, // 0-based index of the correct option
        "explanation": "Brief explanation of why this answer is correct"
      }
    ]
  }
  3. Generate exactly ${questionCount} questions.
  4. Difficulty level: ${difficulty}.
  5. Language: ${language}.
  `;

  const userPrompt = `Here is the document content:\n\n${truncatedText}`;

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
        temperature: 0.5,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error?.message || `Quiz API Error: ${response.statusText}`);
    }

    const data = await response.json();
    const content = data.choices[0]?.message?.content;

    if (!content) {
      throw new Error('No content received from AI');
    }

    // Sanitize content (sometimes models add markdown code blocks)
    const jsonString = content.replace(/```json/g, '').replace(/```/g, '').trim();

    try {
      const quizData: QuizData = JSON.parse(jsonString);

      // Basic Validation
      if (!quizData.questions || !Array.isArray(quizData.questions)) {
        throw new Error('Invalid JSON structure: Missing questions array');
      }

      // Add IDs if missing
      quizData.questions = quizData.questions.map((q, idx) => ({
        ...q,
        id: idx + 1,
        correctAnswerIndex: typeof q.correctAnswerIndex === 'number' ? q.correctAnswerIndex : 0
      }));

      return quizData;
    } catch (parseError) {
      console.error("Failed to parse JSON:", jsonString);
      throw new Error('Failed to parse AI response as JSON. The model might have returned invalid format.');
    }

  } catch (error) {
    console.error('Quiz Generation Failed:', error);
    throw error;
  }
};