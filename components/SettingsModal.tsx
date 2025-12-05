import React, { useState } from 'react';
import { X, Save, Key, Globe, Cpu, FileText, BookOpen } from 'lucide-react';
import { AppSettings, ModelSettings } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  modelSettings: ModelSettings;
  onSave: (newSettings: AppSettings) => void;
  onSaveModelSettings: (newModelSettings: ModelSettings) => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  modelSettings,
  onSave,
  onSaveModelSettings
}) => {
  const [formData, setFormData] = useState<AppSettings>(settings);
  const [modelFormData, setModelFormData] = useState<ModelSettings>(modelSettings);
  const [activeTab, setActiveTab] = useState<'legacy' | 'models'>('models');

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleModelChange = (modelType: 'summary' | 'quiz', field: string, value: string) => {
    setModelFormData({
      ...modelFormData,
      [modelType]: {
        ...modelFormData[modelType],
        [field]: value
      }
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeTab === 'models') {
      onSaveModelSettings(modelFormData);
    } else {
      onSave(formData);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="flex items-center justify-between p-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-800">Model Configuration</h2>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-gray-100 text-gray-500 transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-100">
          <button
            onClick={() => setActiveTab('models')}
            className={`flex-1 px-4 py-2 text-sm font-medium transition-colors ${
              activeTab === 'models'
                ? 'text-primary border-b-2 border-primary bg-indigo-50'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Model Settings
          </button>
          <button
            onClick={() => setActiveTab('legacy')}
            className={`flex-1 px-4 py-2 text-sm font-medium transition-colors ${
              activeTab === 'legacy'
                ? 'text-primary border-b-2 border-primary bg-indigo-50'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Legacy Settings
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {activeTab === 'models' ? (
            <div className="space-y-6">
              {/* Summary Model Settings */}
              <div className="space-y-3 p-4 border border-gray-200 rounded-lg bg-gray-50">
                <div className="flex items-center gap-2 mb-3">
                  <FileText size={20} className="text-primary" />
                  <h3 className="font-medium text-gray-800">PDF Summary Model (Qwen3-VL)</h3>
                </div>

                <div className="space-y-3">
                  <label className="block text-sm font-medium text-gray-700">Base URL</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Globe size={18} className="text-gray-400" />
                    </div>
                    <input
                      type="text"
                      value={modelFormData.summary.baseUrl}
                      onChange={(e) => handleModelChange('summary', 'baseUrl', e.target.value)}
                      placeholder="https://api-inference.modelscope.cn"
                      className="block w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg focus:ring-primary focus:border-primary text-sm"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="block text-sm font-medium text-gray-700">API Key</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Key size={18} className="text-gray-400" />
                    </div>
                    <input
                      type="password"
                      value={modelFormData.summary.apiKey}
                      onChange={(e) => handleModelChange('summary', 'apiKey', e.target.value)}
                      placeholder="Your API Key"
                      className="block w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg focus:ring-primary focus:border-primary text-sm"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="block text-sm font-medium text-gray-700">Model Name</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Cpu size={18} className="text-gray-400" />
                    </div>
                    <input
                      type="text"
                      value={modelFormData.summary.model}
                      onChange={(e) => handleModelChange('summary', 'model', e.target.value)}
                      placeholder="Qwen/Qwen3-VL-30B-A3B-Instruct"
                      className="block w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg focus:ring-primary focus:border-primary text-sm"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Quiz Model Settings */}
              <div className="space-y-3 p-4 border border-gray-200 rounded-lg bg-blue-50">
                <div className="flex items-center gap-2 mb-3">
                  <BookOpen size={20} className="text-blue-600" />
                  <h3 className="font-medium text-gray-800">Quiz Generation Model (DeepSeek)</h3>
                </div>

                <div className="space-y-3">
                  <label className="block text-sm font-medium text-gray-700">Base URL</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Globe size={18} className="text-gray-400" />
                    </div>
                    <input
                      type="text"
                      value={modelFormData.quiz.baseUrl}
                      onChange={(e) => handleModelChange('quiz', 'baseUrl', e.target.value)}
                      placeholder="https://api-inference.modelscope.cn"
                      className="block w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg focus:ring-primary focus:border-primary text-sm"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="block text-sm font-medium text-gray-700">API Key</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Key size={18} className="text-gray-400" />
                    </div>
                    <input
                      type="password"
                      value={modelFormData.quiz.apiKey}
                      onChange={(e) => handleModelChange('quiz', 'apiKey', e.target.value)}
                      placeholder="Your API Key"
                      className="block w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg focus:ring-primary focus:border-primary text-sm"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="block text-sm font-medium text-gray-700">Model Name</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Cpu size={18} className="text-gray-400" />
                    </div>
                    <input
                      type="text"
                      value={modelFormData.quiz.model}
                      onChange={(e) => handleModelChange('quiz', 'model', e.target.value)}
                      placeholder="deepseek-ai/DeepSeek-V3.2"
                      className="block w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg focus:ring-primary focus:border-primary text-sm"
                      required
                    />
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-sm text-gray-500 bg-yellow-50 p-3 rounded-lg">
                Legacy settings use a single model for both tasks. It's recommended to use the Model Settings tab instead.
              </p>

              <div className="space-y-3">
                <label className="block text-sm font-medium text-gray-700">OpenAI Format Base URL</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Globe size={18} className="text-gray-400" />
                  </div>
                  <input
                    type="text"
                    name="baseUrl"
                    value={formData.baseUrl}
                    onChange={handleChange}
                    placeholder="https://api.openai.com/v1"
                    className="block w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg focus:ring-primary focus:border-primary text-sm"
                    required
                  />
                </div>
                <p className="text-xs text-gray-500">Enter the full path including version (e.g., /v1)</p>
              </div>

              <div className="space-y-3">
                <label className="block text-sm font-medium text-gray-700">API Key</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Key size={18} className="text-gray-400" />
                  </div>
                  <input
                    type="password"
                    name="apiKey"
                    value={formData.apiKey}
                    onChange={handleChange}
                    placeholder="sk-..."
                    className="block w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg focus:ring-primary focus:border-primary text-sm"
                    required
                  />
                </div>
              </div>

              <div className="space-y-3">
                <label className="block text-sm font-medium text-gray-700">Model Name</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Cpu size={18} className="text-gray-400" />
                  </div>
                  <input
                    type="text"
                    name="model"
                    value={formData.model}
                    onChange={handleChange}
                    placeholder="gpt-4o-mini"
                    className="block w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg focus:ring-primary focus:border-primary text-sm"
                    required
                  />
                </div>
              </div>
            </div>
          )}

          <div className="pt-4 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-primary rounded-lg hover:bg-indigo-600 shadow-md shadow-indigo-200 transition-all flex items-center gap-2"
            >
              <Save size={16} />
              Save Settings
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SettingsModal;