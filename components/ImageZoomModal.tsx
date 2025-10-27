import React from 'react';
import type { ImageResult } from '../types';
import { XIcon } from './icons';

interface ImageZoomModalProps {
  image: ImageResult | null;
  onClose: () => void;
}

export const ImageZoomModal: React.FC<ImageZoomModalProps> = ({ image, onClose }) => {
  if (!image) return null;

  return (
    <div 
      className="fixed inset-0 bg-slate-900/90 backdrop-blur-md flex items-center justify-center z-50 p-4" 
      onClick={onClose}
      aria-modal="true"
      role="dialog"
    >
      <button 
        onClick={onClose}
        className="absolute top-4 right-4 text-white/70 hover:text-white transition-colors"
        aria-label="画像を閉じる"
      >
        <XIcon className="w-8 h-8" />
      </button>
      
      <div className="relative max-w-4xl max-h-[90vh]" onClick={e => e.stopPropagation()}>
        <img
          src={`data:${image.mimeType};base64,${image.base64}`}
          alt={image.descriptionEn}
          className="w-full h-auto object-contain max-h-[90vh] rounded-lg shadow-2xl"
        />
      </div>
    </div>
  );
};
