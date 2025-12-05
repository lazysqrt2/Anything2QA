export interface AppSettings {
  apiKey: string;
  baseUrl: string;
  model: string;
}

export interface ModelSettings {
  summary: {
    baseUrl: string;
    apiKey: string;
    model: string;
  };
  quiz: {
    baseUrl: string;
    apiKey: string;
    model: string;
  };
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
}

export interface QuizData {
  title: string;
  summary: string;
  questions: QuizQuestion[];
}

export interface QuizState {
  answers: Record<number, number>; // questionId -> selectedOptionIndex
  score: number;
  isFinished: boolean;
  currentQuestionIndex: number;
}

export enum AppStatus {
  IDLE = 'IDLE',
  PARSING = 'PARSING',
  GENERATING = 'GENERATING',
  READY = 'READY',
  ERROR = 'ERROR',
}

export interface GenerationParams {
  difficulty: 'Easy' | 'Medium' | 'Hard';
  questionCount: number;
  language: string;
}