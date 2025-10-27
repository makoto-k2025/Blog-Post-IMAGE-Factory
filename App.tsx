import React, { useState } from 'react';
import JSZip from 'jszip';
import saveAs from 'file-saver';

import { Header } from './components/Header';
import { ImageCard } from './components/ImageCard';
import { RedoModal } from './components/RedoModal';
import { ImageZoomModal } from './components/ImageZoomModal';
import { Loader } from './components/Loader';
import { SparklesIcon, DownloadAllIcon } from './components/icons';
import type { ImageResult, PromptInstruction } from './types';
import { generateImagePrompts, generateImage, editImage } from './services/geminiService';

const imageStyleOptions = [
  { id: 'default', label: '標準' },
  { id: 'line-art', label: '線画' },
  { id: 'watercolor', label: '水彩画' },
  { id: 'abstract', label: '抽象画' },
];

const App: React.FC = () => {
  const [blogContent, setBlogContent] = useState('');
  const [imageStyle, setImageStyle] = useState('default');
  const [imageResults, setImageResults] = useState<ImageResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [error, setError] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [imageToRedo, setImageToRedo] = useState<ImageResult | null>(null);
  const [isRedoProcessing, setIsRedoProcessing] = useState(false);
  const [zoomedImage, setZoomedImage] = useState<ImageResult | null>(null);

  const handleGenerateImages = async () => {
    if (!blogContent.trim()) {
      setError('ブログ記事の内容を入力してください。');
      return;
    }
    setError(null);
    setIsLoading(true);
    setImageResults([]);

    try {
      setLoadingMessage('画像プロンプトを生成中...');
      const prompts: PromptInstruction[] = await generateImagePrompts(blogContent, imageStyle);
      const totalImages = prompts.length;

      setLoadingMessage(`画像を生成中 (1/${totalImages})...`);
      const imagePromises = prompts.map((p, index) => 
        generateImage(p.prompt).then(imageData => {
          setLoadingMessage(`画像を生成中 (${index + 2}/${totalImages})...`);
          return {
            id: `${p.type}-${Date.now()}`,
            type: p.type,
            ...p,
            ...imageData,
          };
        })
      );

      const newImages = await Promise.all(imagePromises);
      setImageResults(newImages);

    } catch (err) {
      console.error(err);
      setError('画像の生成中にエラーが発生しました。コンソールで詳細を確認してください。');
    } finally {
      setIsLoading(false);
      setLoadingMessage('');
    }
  };

  const handleOpenRedoModal = (image: ImageResult) => {
    setImageToRedo(image);
    setIsModalOpen(true);
  };

  const handleCloseRedoModal = () => {
    if (isRedoProcessing) return;
    setImageToRedo(null);
    setIsModalOpen(false);
  };

  const handleRedoSubmit = async (newPrompt: string) => {
    if (!imageToRedo) return;
    
    setIsRedoProcessing(true);
    setError(null);

    try {
      const { base64, mimeType } = await editImage(imageToRedo.base64, imageToRedo.mimeType, newPrompt);
      
      setImageResults(prevResults =>
        prevResults.map(img =>
          img.id === imageToRedo.id
            ? { ...img, base64, mimeType, prompt: newPrompt }
            : img
        )
      );
      handleCloseRedoModal();
    } catch (err) {
      console.error(err);
      setError('画像の編集中にエラーが発生しました。');
      // Keep modal open on error to allow retry
    } finally {
      setIsRedoProcessing(false);
    }
  };

  const downloadAllImages = async () => {
    if (imageResults.length === 0) return;
    
    const zip = new JSZip();
    imageResults.forEach(image => {
        const fileExtension = image.mimeType.split('/')[1] || 'png';
        const fileName = `${image.type}-${image.id}.${fileExtension}`;
        zip.file(fileName, image.base64, { base64: true });
    });

    zip.generateAsync({ type: 'blob' }).then(content => {
        saveAs(content, 'blog-images.zip');
    });
  };
  
  const handleOpenZoomModal = (image: ImageResult) => {
    setZoomedImage(image);
  };

  const handleCloseZoomModal = () => {
    setZoomedImage(null);
  };

  return (
    <div className="bg-slate-900 text-white min-h-screen">
      {isLoading && <Loader message={loadingMessage} />}
      <RedoModal 
        isOpen={isModalOpen}
        onClose={handleCloseRedoModal}
        image={imageToRedo}
        onSubmit={handleRedoSubmit}
        isProcessing={isRedoProcessing}
      />
      <ImageZoomModal 
        image={zoomedImage}
        onClose={handleCloseZoomModal}
      />
      <main className="container mx-auto px-4 py-8 md:py-12">
        <Header />

        <div className="max-w-4xl mx-auto">
          <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 shadow-lg space-y-6">
            <div>
              <label htmlFor="blog-content" className="block text-lg font-semibold text-slate-300 mb-2">
                1. ブログ記事を貼り付け
              </label>
              <textarea
                id="blog-content"
                rows={10}
                className="w-full bg-slate-900 border border-slate-600 rounded-md p-4 text-slate-300 focus:ring-2 focus:ring-cyan-500 focus:outline-none transition-shadow"
                placeholder="ここにブログ記事のテキストを貼り付けます..."
                value={blogContent}
                onChange={(e) => setBlogContent(e.target.value)}
                disabled={isLoading}
              />
            </div>

            <div>
              <label className="block text-lg font-semibold text-slate-300 mb-3">
                2. 画像のスタイルを選択
              </label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {imageStyleOptions.map(style => (
                  <label
                    key={style.id}
                    className={`cursor-pointer rounded-lg border p-3 text-center font-semibold transition-all duration-200 ${
                      imageStyle === style.id
                        ? 'border-cyan-500 bg-cyan-900/50 text-cyan-300 ring-2 ring-cyan-500'
                        : 'border-slate-600 bg-slate-900/50 text-slate-400 hover:bg-slate-700 hover:border-slate-500'
                    }`}
                  >
                    <input
                      type="radio"
                      name="image-style"
                      value={style.id}
                      checked={imageStyle === style.id}
                      onChange={() => setImageStyle(style.id)}
                      className="sr-only"
                      disabled={isLoading}
                    />
                    {style.label}
                  </label>
                ))}
              </div>
            </div>

            <button
              onClick={handleGenerateImages}
              disabled={isLoading || !blogContent.trim()}
              className="w-full flex items-center justify-center gap-2 px-6 py-3 rounded-md bg-cyan-500 text-white font-semibold hover:bg-cyan-600 transition-colors disabled:bg-cyan-700 disabled:opacity-70 !mt-8"
            >
              <SparklesIcon className="w-5 h-5" />
              <span>3. 画像を生成</span>
            </button>
            {error && <p className="text-red-400 mt-4 text-center">{error}</p>}
          </div>

          {imageResults.length > 0 && (
            <div className="mt-12">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-3xl font-bold text-slate-200">
                  生成された画像
                </h2>
                <button
                  onClick={downloadAllImages}
                  className="flex items-center gap-2 px-4 py-2 rounded-md bg-slate-700 text-slate-300 hover:bg-slate-600 transition-colors"
                >
                  <DownloadAllIcon className="w-5 h-5" />
                  <span>すべてダウンロード</span>
                </button>
              </div>
              <div className="grid grid-cols-1 gap-8 max-w-3xl mx-auto">
                {imageResults.map(image => (
                  <ImageCard 
                    key={image.id} 
                    image={image} 
                    onRedo={() => handleOpenRedoModal(image)}
                    onZoom={() => handleOpenZoomModal(image)}
                    isProcessing={isRedoProcessing && imageToRedo?.id === image.id}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default App;