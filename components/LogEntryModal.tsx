import React, { useState, useRef } from 'react';
import { Camera, Type, X, Upload, Mic } from 'lucide-react';
import { Button } from './ui/Button';
import { parseImageLog, parseTextLog } from '../services/geminiService';
import { FoodItem } from '../types';

interface LogEntryModalProps {
  onClose: () => void;
  onSuccess: (items: FoodItem[], type: 'text' | 'image') => void;
}

export const LogEntryModal: React.FC<LogEntryModalProps> = ({ onClose, onSuccess }) => {
  const [activeTab, setActiveTab] = useState<'text' | 'image'>('text');
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleTextSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    
    setIsLoading(true);
    setError(null);
    try {
      const items = await parseTextLog(inputText);
      onSuccess(items, 'text');
    } catch (err) {
      setError("Couldn't understand that. Please try describing your meal differently.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsLoading(true);
    setError(null);

    try {
      // Convert to base64
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64String = reader.result as string;
        // Strip the data:image/xyz;base64, prefix
        const base64Data = base64String.split(',')[1];
        
        try {
            const items = await parseImageLog(base64Data, file.type);
            onSuccess(items, 'image');
        } catch (apiErr) {
             setError("Couldn't analyze the image. Please try again or use text.");
             setIsLoading(false);
        }
      };
      reader.readAsDataURL(file);
    } catch (err) {
      setError("Error reading file.");
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-stone-900/50 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-4">
      <div className="bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-lg shadow-2xl flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-stone-100">
          <h2 className="text-xl font-bold text-stone-800">Log Meal</h2>
          <button onClick={onClose} className="p-2 hover:bg-stone-100 rounded-full transition-colors">
            <X className="w-6 h-6 text-stone-500" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex p-2 gap-2 bg-stone-50 mx-6 mt-6 rounded-xl">
          <button
            onClick={() => setActiveTab('text')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'text' ? 'bg-white text-emerald-700 shadow-sm' : 'text-stone-500 hover:text-stone-700'
            }`}
          >
            <Type className="w-4 h-4" />
            Text
          </button>
          <button
            onClick={() => setActiveTab('image')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'image' ? 'bg-white text-emerald-700 shadow-sm' : 'text-stone-500 hover:text-stone-700'
            }`}
          >
            <Camera className="w-4 h-4" />
            Photo
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto">
          {error && (
            <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg">
              {error}
            </div>
          )}

          {activeTab === 'text' ? (
            <form onSubmit={handleTextSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-2">What did you eat?</label>
                <textarea
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="e.g., I had a turkey sandwich and a diet coke..."
                  className="w-full h-32 p-4 rounded-xl border border-stone-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 resize-none"
                  autoFocus
                />
              </div>
              <Button type="submit" className="w-full py-3" isLoading={isLoading} disabled={!inputText.trim()}>
                {isLoading ? 'Analyzing...' : 'Log Meal'}
              </Button>
            </form>
          ) : (
            <div className="space-y-4">
               <div 
                 onClick={() => fileInputRef.current?.click()}
                 className="border-2 border-dashed border-stone-200 rounded-xl h-48 flex flex-col items-center justify-center cursor-pointer hover:border-emerald-500 hover:bg-emerald-50/50 transition-all group"
               >
                 <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                   <Upload className="w-6 h-6 text-emerald-600" />
                 </div>
                 <span className="text-stone-600 font-medium">Click to upload photo</span>
                 <span className="text-stone-400 text-sm mt-1">Supports JPG, PNG</span>
               </div>
               <input
                 type="file"
                 ref={fileInputRef}
                 onChange={handleImageUpload}
                 accept="image/*"
                 className="hidden"
               />
               {isLoading && (
                  <div className="flex items-center justify-center gap-2 text-emerald-600 py-2">
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    <span>Analyzing food image...</span>
                  </div>
               )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};