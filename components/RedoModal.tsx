
import React, { useState, useEffect } from 'react';
import type { ImageResult } from '../types';
import { SparklesIcon, LoaderCircleIcon } from './icons';

interface RedoModalProps {
  isOpen: boolean;
  onClose: () => void;
  image: ImageResult | null;
  onSubmit: (prompt: string) => Promise<void>;
  isProcessing: boolean;
}

export const RedoModal: React.FC<RedoModalProps> = ({ isOpen, onClose, image, onSubmit, isProcessing }) => {
  const [prompt, setPrompt] = useState('');

  useEffect(() => {
    if (image) {
      // Pre-fill with a helpful prompt, but allow user to overwrite
      setPrompt(image.prompt);
    }
  }, [image]);

  if (!isOpen || !image) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (prompt.trim()) {
      onSubmit(prompt);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center z-40" onClick={onClose}>
      <div 
        className="bg-slate-800 rounded-lg shadow-2xl w-full max-w-3xl border border-slate-700 m-4 relative flex flex-col md:flex-row overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        <div className="w-full md:w-1/2 flex-shrink-0">
          <img 
            src={`data:${image.mimeType};base64,${image.base64}`} 
            alt={image.descriptionEn} 
            className="w-full h-full object-cover" 
          />
        </div>
        <div className="p-6 flex flex-col w-full md:w-1/2">
          <h2 className="text-2xl font-bold text-white mb-2">画像を再生成/編集</h2>
          <p className="text-slate-400 text-sm mb-4">
            新しいプロンプトを入力して画像を再生成するか、編集指示（例：「add a cat to the image」）を入力してください。
          </p>
          <form onSubmit={handleSubmit} className="flex flex-col flex-grow">
            <textarea
              className="w-full h-40 bg-slate-900 border border-slate-700 rounded-md p-3 text-slate-300 focus:ring-2 focus:ring-cyan-500 focus:outline-none transition-shadow flex-grow"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="例: Change the background to a starry night"
              disabled={isProcessing}
            />
            <div className="mt-4 flex gap-4">
              <button 
                type="button" 
                onClick={onClose} 
                disabled={isProcessing}
                className="w-full px-4 py-2 rounded-md bg-slate-700 text-slate-300 hover:bg-slate-600 transition-colors disabled:opacity-50"
              >
                キャンセル
              </button>
              <button 
                type="submit" 
                disabled={!prompt.trim() || isProcessing}
                className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-md bg-cyan-500 text-white font-semibold hover:bg-cyan-600 transition-colors disabled:bg-cyan-700 disabled:opacity-70"
              >
                {isProcessing ? (
                  <>
                    <LoaderCircleIcon className="w-5 h-5 animate-spin" />
                    <span>処理中...</span>
                  </>
                ) : (
                  <>
                    <SparklesIcon className="w-5 h-5" />
                    <span>生成</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
