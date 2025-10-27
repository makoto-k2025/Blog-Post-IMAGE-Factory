import React, { useState } from 'react';
import type { ImageResult } from '../types';
import { ChevronDownIcon, DownloadIcon, EditIcon, ClipboardIcon, CheckIcon, LoaderCircleIcon } from './icons';

interface ImageCardProps {
  image: ImageResult;
  onRedo: () => void;
  onZoom: () => void;
  isProcessing?: boolean;
}

export const ImageCard: React.FC<ImageCardProps> = ({ image, onRedo, onZoom, isProcessing }) => {
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  const downloadImage = () => {
    const link = document.createElement('a');
    const fileExtension = image.mimeType.split('/')[1] || 'png';
    link.href = `data:${image.mimeType};base64,${image.base64}`;
    link.download = `${image.type}-${image.id}.${fileExtension}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopyPrompt = () => {
    navigator.clipboard.writeText(image.prompt).then(() => {
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    });
  };

  const typeDisplay = {
    cover: { label: 'カバーアート', color: 'bg-indigo-500' },
    illustration: { label: 'イラスト', color: 'bg-teal-500' },
    diagram: { label: '図解', color: 'bg-amber-500' },
    diagram_detailed: { label: '図解 (詳細)', color: 'bg-rose-500' },
  };

  return (
    <div className="bg-slate-800 rounded-lg overflow-hidden shadow-lg border border-slate-700 flex flex-col">
      <div className="relative">
        <img 
            src={`data:${image.mimeType};base64,${image.base64}`} 
            alt={image.descriptionEn} 
            className="w-full h-auto object-cover cursor-zoom-in"
            onClick={onZoom}
        />
        <span className={`absolute top-2 left-2 px-2 py-1 text-xs font-bold text-white rounded-full ${typeDisplay[image.type].color}`}>
            {typeDisplay[image.type].label}
        </span>
        {isProcessing && (
          <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-sm flex flex-col items-center justify-center text-center p-4 z-10">
            <LoaderCircleIcon className="w-10 h-10 text-cyan-400 animate-spin" />
            <p className="mt-2 text-sm font-semibold text-slate-300">画像を更新中...</p>
          </div>
        )}
      </div>
      <div className="p-4 flex-grow flex flex-col">
        <div className="flex justify-end gap-2 mb-2">
            <button onClick={downloadImage} className="p-2 bg-slate-700 hover:bg-slate-600 rounded-full transition-colors" title="画像をダウンロード">
                <DownloadIcon className="w-4 h-4 text-slate-300" />
            </button>
            <button onClick={onRedo} className="p-2 bg-slate-700 hover:bg-slate-600 rounded-full transition-colors" title="画像を再生成/編集">
                <EditIcon className="w-4 h-4 text-slate-300" />
            </button>
        </div>
        
        <button 
          onClick={() => setIsDetailsOpen(!isDetailsOpen)}
          className="w-full text-left font-semibold text-slate-300 flex justify-between items-center p-2 rounded hover:bg-slate-700/50"
        >
          <span>画像の詳細</span>
          <ChevronDownIcon className={`w-5 h-5 transition-transform ${isDetailsOpen ? 'rotate-180' : ''}`} />
        </button>

        {isDetailsOpen && (
          <div className="mt-2 space-y-3 text-sm px-2">
            <div>
                <h4 className="font-bold text-cyan-400 text-xs uppercase">説明 (英語)</h4>
                <p className="text-slate-400">{image.descriptionEn}</p>
            </div>
            <div>
                <h4 className="font-bold text-cyan-400 text-xs uppercase">説明 (日本語)</h4>
                <p className="text-slate-400">{image.descriptionJp}</p>
            </div>
            <div>
                <div className="flex justify-between items-center mb-1">
                    <h4 className="font-bold text-cyan-400 text-xs uppercase">AIプロンプト</h4>
                    <button 
                        onClick={handleCopyPrompt} 
                        className="flex items-center gap-1.5 text-slate-400 hover:text-white px-2 py-1 rounded-md hover:bg-slate-700 transition-colors text-xs"
                        aria-label="プロンプトをコピー"
                    >
                        {isCopied ? (
                            <>
                                <CheckIcon className="w-3 h-3 text-green-400" />
                                <span>コピーしました</span>
                            </>
                        ) : (
                            <>
                                <ClipboardIcon className="w-3 h-3" />
                                <span>コピー</span>
                            </>
                        )}
                    </button>
                </div>
                <p className="text-slate-500 text-xs font-mono bg-slate-900/50 p-2 rounded">{image.prompt}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};