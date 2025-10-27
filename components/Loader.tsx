import React from 'react';
import { LoaderCircleIcon } from './icons';

interface LoaderProps {
  message: string;
}

export const Loader: React.FC<LoaderProps> = ({ message }) => (
  <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm flex flex-col items-center justify-center z-50">
    <LoaderCircleIcon className="w-16 h-16 text-cyan-500 animate-spin" />
    <p className="mt-4 text-lg text-slate-300 font-semibold">{message || 'リクエストを処理中...'}</p>
    <p className="mt-2 text-sm text-slate-500">しばらくお待ちください。</p>
  </div>
);