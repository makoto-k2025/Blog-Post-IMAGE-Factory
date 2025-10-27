import React from 'react';
import { BotMessageSquareIcon } from './icons';

export const Header: React.FC = () => (
  <header className="text-center mb-8 md:mb-12">
    <div className="inline-flex items-center gap-4">
      <BotMessageSquareIcon className="w-12 h-12 text-cyan-400" />
      <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 text-transparent bg-clip-text">
        ブログ記事画像ファクトリー
      </h1>
    </div>
    <p className="mt-4 text-lg text-slate-400 max-w-3xl mx-auto">
      ブログ記事を入力すると、AIがカスタム画像の完全なセットを生成します。その後、簡単なテキストコマンドで画像を修正できます。
    </p>
  </header>
);