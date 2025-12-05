import React, { useState } from 'react';
import { QuizData, QuizState } from '../types';
import { CheckCircle, XCircle, ChevronRight, RotateCcw, Award } from 'lucide-react';

interface QuizPlayerProps {
  data: QuizData;
  onReset: () => void;
}

const QuizPlayer: React.FC<QuizPlayerProps> = ({ data, onReset }) => {
  const [state, setState] = useState<QuizState>({
    answers: {},
    score: 0,
    isFinished: false,
    currentQuestionIndex: 0,
  });

  const currentQuestion = data.questions[state.currentQuestionIndex];
  const totalQuestions = data.questions.length;
  const hasAnsweredCurrent = state.answers[currentQuestion.id] !== undefined;

  const handleOptionSelect = (optionIndex: number) => {
    if (hasAnsweredCurrent || state.isFinished) return;

    const isCorrect = optionIndex === currentQuestion.correctAnswerIndex;
    const newAnswers = { ...state.answers, [currentQuestion.id]: optionIndex };
    const newScore = isCorrect ? state.score + 1 : state.score;

    setState((prev) => ({
      ...prev,
      answers: newAnswers,
      score: newScore,
    }));
  };

  const handleNext = () => {
    if (state.currentQuestionIndex < totalQuestions - 1) {
      setState((prev) => ({
        ...prev,
        currentQuestionIndex: prev.currentQuestionIndex + 1,
      }));
    } else {
      setState((prev) => ({
        ...prev,
        isFinished: true,
      }));
    }
  };

  const calculatePercentage = () => Math.round((state.score / totalQuestions) * 100);

  if (state.isFinished) {
    return (
      <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100 max-w-2xl mx-auto p-8 text-center animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="w-20 h-20 bg-yellow-100 text-yellow-600 rounded-full flex items-center justify-center mx-auto mb-6">
          <Award size={40} />
        </div>
        <h2 className="text-3xl font-bold text-gray-800 mb-2">Quiz Completed!</h2>
        <p className="text-gray-500 mb-8">You finished {data.title}</p>

        <div className="bg-gray-50 rounded-2xl p-8 mb-8">
          <div className="text-5xl font-black text-primary mb-2">{calculatePercentage()}%</div>
          <p className="text-gray-600">
            You got <span className="font-semibold text-gray-900">{state.score}</span> out of <span className="font-semibold text-gray-900">{totalQuestions}</span> correct
          </p>
        </div>

        <button
          onClick={onReset}
          className="w-full py-4 px-6 bg-primary text-white rounded-xl font-semibold hover:bg-indigo-600 transition-all flex items-center justify-center gap-2"
        >
          <RotateCcw size={20} />
          Create Another Quiz
        </button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-3xl mx-auto">
      {/* Progress Header */}
      <div className="mb-6 flex items-center justify-between text-sm font-medium text-gray-500">
        <span>Question {state.currentQuestionIndex + 1} of {totalQuestions}</span>
        <span>Score: {state.score}</span>
      </div>
      <div className="w-full h-2 bg-gray-200 rounded-full mb-8 overflow-hidden">
        <div 
          className="h-full bg-primary transition-all duration-300 ease-out"
          style={{ width: `${((state.currentQuestionIndex + 1) / totalQuestions) * 100}%` }}
        />
      </div>

      {/* Question Card */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
        <div className="p-6 md:p-8">
          <h3 className="text-xl font-bold text-gray-800 mb-6 leading-relaxed">
            {currentQuestion.question}
          </h3>

          <div className="space-y-3">
            {currentQuestion.options.map((option, idx) => {
              const isSelected = state.answers[currentQuestion.id] === idx;
              const isCorrect = idx === currentQuestion.correctAnswerIndex;
              const showResult = hasAnsweredCurrent;

              let buttonClass = "w-full text-left p-4 rounded-xl border-2 transition-all duration-200 flex items-center justify-between group ";
              
              if (showResult) {
                if (isCorrect) {
                  buttonClass += "border-green-500 bg-green-50 text-green-800";
                } else if (isSelected) {
                  buttonClass += "border-red-500 bg-red-50 text-red-800";
                } else {
                  buttonClass += "border-gray-200 opacity-50";
                }
              } else {
                buttonClass += "border-gray-200 hover:border-primary hover:bg-indigo-50 text-gray-700";
              }

              return (
                <button
                  key={idx}
                  onClick={() => handleOptionSelect(idx)}
                  disabled={showResult}
                  className={buttonClass}
                >
                  <span className="font-medium">{option}</span>
                  {showResult && isCorrect && <CheckCircle size={20} className="text-green-600" />}
                  {showResult && isSelected && !isCorrect && <XCircle size={20} className="text-red-500" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Feedback & Navigation Footer */}
        {hasAnsweredCurrent && (
          <div className="bg-gray-50 p-6 border-t border-gray-100 animate-in fade-in duration-300">
            <div className="mb-4">
              <h4 className="font-semibold text-gray-900 mb-1">Explanation</h4>
              <p className="text-gray-600 text-sm leading-relaxed">{currentQuestion.explanation}</p>
            </div>
            <div className="flex justify-end">
              <button
                onClick={handleNext}
                className="px-6 py-2.5 bg-primary text-white rounded-lg font-semibold hover:bg-indigo-600 transition-colors flex items-center gap-2"
              >
                {state.currentQuestionIndex < totalQuestions - 1 ? 'Next Question' : 'Finish Quiz'}
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default QuizPlayer;