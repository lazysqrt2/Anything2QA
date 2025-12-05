import React, { useState } from 'react';
import { Upload, FileText, Settings, Loader2, BookOpen, AlertCircle } from 'lucide-react';
import SettingsModal from './components/SettingsModal';
import QuizPlayer from './components/QuizPlayer';
import { extractTextFromFile } from './services/parser';
import { generateQuizFromText } from './services/quizService';
import { generateDocumentSummary } from './services/summaryService';
import { AppSettings, AppStatus, GenerationParams, QuizData, ModelSettings } from './types';

const App: React.FC = () => {
  // --- State ---
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [error, setError] = useState<string | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [quizData, setQuizData] = useState<QuizData | null>(null);
  const [loadingMessage, setLoadingMessage] = useState('Processing...');

  // Default Settings (Legacy)
  const [settings, setSettings] = useState<AppSettings>({
    apiKey: '',
    baseUrl: 'https://api.openai.com/v1',
    model: 'gpt-4o-mini',
  });

  // Model Settings (New)
  const [modelSettings, setModelSettings] = useState<ModelSettings>({
    summary: {
      baseUrl: 'https://api-inference.modelscope.cn',
      apiKey: 'ms-c07e96a1-50f7-4057-979d-ed42fc17156a',
      model: 'Qwen/Qwen3-VL-30B-A3B-Instruct'
    },
    quiz: {
      baseUrl: 'https://api-inference.modelscope.cn',
      apiKey: 'ms-c07e96a1-50f7-4057-979d-ed42fc17156a',
      model: 'deepseek-ai/DeepSeek-V3.2'
    }
  });

  // Generation Params
  const [genParams, setGenParams] = useState<GenerationParams>({
    difficulty: 'Medium',
    questionCount: 5,
    language: 'English',
  });

  // --- Handlers ---
  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Reset previous state
    setError(null);
    setQuizData(null);

    // Validation - Check if we have model settings configured
    if (!modelSettings.summary.apiKey || !modelSettings.quiz.apiKey) {
      setError('Please configure your API keys in settings first.');
      setIsSettingsOpen(true);
      return;
    }

    try {
      setStatus(AppStatus.PARSING);
      setLoadingMessage(`Reading ${file.name}...`);

      const text = await extractTextFromFile(file);

      if (!text || text.length < 50) {
        throw new Error('Extracted text is too short. Please upload a document with more content.');
      }

      setStatus(AppStatus.GENERATING);
      setLoadingMessage('AI is analyzing document and generating quiz...');

      // First generate summary using Qwen3-VL
      setLoadingMessage('Generating document summary...');
      const summary = await generateDocumentSummary(text, modelSettings.summary);

      // Then generate quiz using DeepSeek
      setLoadingMessage('Creating quiz questions...');
      const quiz = await generateQuizFromText(text, modelSettings.quiz, genParams);

      // Merge summary data with quiz data
      const enrichedQuiz: QuizData = {
        ...quiz,
        title: summary.title || quiz.title,
        summary: summary.summary || quiz.summary
      };

      setQuizData(enrichedQuiz);
      setStatus(AppStatus.READY);

    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Something went wrong');
      setStatus(AppStatus.ERROR);
    }
  };

  const resetApp = () => {
    setStatus(AppStatus.IDLE);
    setQuizData(null);
    setError(null);
  };

  // --- Render Helpers ---

  const renderIdleState = () => (
    <div className="max-w-xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="bg-white rounded-3xl shadow-xl p-8 border border-white/50 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-primary to-purple-500"></div>
        
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-indigo-50 text-primary rounded-2xl flex items-center justify-center mx-auto mb-4">
            <BookOpen size={32} />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Upload Document</h2>
          <p className="text-gray-500">Upload a PDF or Text file to instantly generate a quiz.</p>
        </div>

        {/* Configuration Mini-Form */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div>
             <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Difficulty</label>
             <select 
               className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-primary focus:border-primary outline-none"
               value={genParams.difficulty}
               onChange={(e) => setGenParams({...genParams, difficulty: e.target.value as any})}
             >
               <option>Easy</option>
               <option>Medium</option>
               <option>Hard</option>
             </select>
          </div>
          <div>
             <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Questions</label>
             <select 
               className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-primary focus:border-primary outline-none"
               value={genParams.questionCount}
               onChange={(e) => setGenParams({...genParams, questionCount: Number(e.target.value)})}
             >
               <option value="5">5 Questions</option>
               <option value="10">10 Questions</option>
               <option value="15">15 Questions</option>
             </select>
          </div>
        </div>

        {/* Dropzone */}
        <div className="relative group">
          <input
            type="file"
            accept=".pdf,.txt,.md"
            onChange={handleFileChange}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
          />
          <div className="border-2 border-dashed border-gray-300 rounded-xl p-10 transition-all group-hover:border-primary group-hover:bg-indigo-50/50 flex flex-col items-center justify-center text-center">
            <div className="p-4 bg-gray-100 rounded-full text-gray-400 group-hover:text-primary group-hover:bg-white transition-colors mb-3 shadow-sm">
              <Upload size={24} />
            </div>
            <p className="text-sm font-medium text-gray-700">Click to upload or drag and drop</p>
            <p className="text-xs text-gray-400 mt-1">PDF, Markdown, or Text files</p>
          </div>
        </div>

        {/* Warning about PPT */}
        <div className="mt-6 text-center">
           <p className="text-xs text-gray-400">
             Note: For PPT/PPTX files, please save as PDF first.
           </p>
        </div>
      </div>
    </div>
  );

  const renderLoadingState = () => (
    <div className="max-w-md mx-auto text-center py-20 animate-in fade-in duration-500">
      <div className="relative w-24 h-24 mx-auto mb-8">
        <div className="absolute inset-0 border-4 border-gray-200 rounded-full"></div>
        <div className="absolute inset-0 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        <div className="absolute inset-0 flex items-center justify-center">
          <FileText size={32} className="text-primary animate-pulse" />
        </div>
      </div>
      <h3 className="text-xl font-bold text-gray-800 mb-2">{loadingMessage}</h3>
      <p className="text-gray-500">This might take a few seconds depending on the file size.</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f8fafc] text-gray-900 font-sans selection:bg-primary/20 selection:text-primary">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={resetApp}>
            <div className="w-8 h-8 bg-gradient-to-br from-primary to-purple-600 rounded-lg flex items-center justify-center text-white shadow-md">
              <BookOpen size={18} strokeWidth={3} />
            </div>
            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600">
              Anything2QA
            </span>
          </div>
          
          <button
            onClick={() => setIsSettingsOpen(true)}
            className="p-2 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-full transition-colors relative"
            title="Settings"
          >
            <Settings size={20} />
            {!settings.apiKey && (
              <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></span>
            )}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
        {error && (
          <div className="max-w-xl mx-auto mb-8 p-4 bg-red-50 text-red-700 border border-red-200 rounded-xl flex items-start gap-3 animate-in fade-in slide-in-from-top-2">
            <AlertCircle size={20} className="shrink-0 mt-0.5" />
            <div className="flex-1">
              <h4 className="font-semibold text-sm">Error</h4>
              <p className="text-sm opacity-90">{error}</p>
            </div>
            <button onClick={() => setError(null)} className="text-red-400 hover:text-red-600">✕</button>
          </div>
        )}

        {status === AppStatus.IDLE || status === AppStatus.ERROR ? renderIdleState() : null}
        
        {(status === AppStatus.PARSING || status === AppStatus.GENERATING) ? renderLoadingState() : null}
        
        {status === AppStatus.READY && quizData && (
          <QuizPlayer data={quizData} onReset={resetApp} />
        )}
      </main>

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        modelSettings={modelSettings}
        onSave={setSettings}
        onSaveModelSettings={setModelSettings}
      />
    </div>
  );
};

export default App;