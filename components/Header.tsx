import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="bg-slate-900/80 backdrop-blur-sm sticky top-0 z-40 border-b border-slate-800">
      <div className="container mx-auto px-4 py-4">
        <h1 className="text-2xl font-bold text-cyan-400">
          AI 만화 번역기
        </h1>
        <p className="text-sm text-slate-400">
          플로팅 뷰어로 만화를 번역하고 비교해 보세요.
        </p>
      </div>
    </header>
  );
};

export default Header;