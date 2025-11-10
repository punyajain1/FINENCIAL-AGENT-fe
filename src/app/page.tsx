'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import { LoadingState } from '../types';

// Dynamic imports to prevent hydration issues
const Portfolio = dynamic(() => import('../components/Portfolio/Portfolio'), {
  ssr: false,
  loading: () => <div className="animate-pulse bg-gray-200 h-64 rounded-lg"></div>
});

const News = dynamic(() => import('../components/News/News'), {
  ssr: false,
  loading: () => <div className="animate-pulse bg-gray-200 h-64 rounded-lg"></div>
});

const Chat = dynamic(() => import('../components/Chat/Chat'), {
  ssr: false,
  loading: () => <div className="animate-pulse bg-gray-200 h-64 rounded-lg"></div>
});

export default function Home() {
  const [activeSection, setActiveSection] = useState<'portfolio' | 'news' | 'chat'>('portfolio');
  const [loading, setLoading] = useState<LoadingState>({
    portfolio: false,
    news: false,
    chat: false,
    addingAsset: false,
    updatingAsset: false,
    removingAsset: false,
    aiRecommendation: null,
  });

  const navigation = [
    { id: 'portfolio', label: 'Portfolio', icon: '💼' },
    { id: 'news', label: 'News', icon: '📰' },
    { id: 'chat', label: 'AI Assistant', icon: '🤖' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="text-2xl">📊</div>
              <h1 className="text-xl font-bold text-black">Financial Adviser</h1>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm text-gray-600">Live Data</span>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-8">
            {navigation.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveSection(item.id as any)}
                className={`flex items-center gap-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeSection === item.id
                    ? 'border-black text-black'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <span>{item.icon}</span>
                {item.label}
                {loading[item.id as keyof LoadingState] && item.id !== 'addingAsset' && item.id !== 'updatingAsset' && item.id !== 'removingAsset' && (
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                )}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-8">
          {activeSection === 'portfolio' && (
            <Portfolio loading={loading} setLoading={setLoading} />
          )}
          {activeSection === 'news' && (
            <News loading={loading} setLoading={setLoading} />
          )}
          {activeSection === 'chat' && (
            <Chat loading={loading} setLoading={setLoading} />
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center text-gray-500 text-sm">
            <p className="mb-2">
              Financial Adviser - Cryptocurrency & Precious Metals Portfolio Management
            </p>
            <p>
              ⚠️ <strong>Disclaimer:</strong> This platform provides AI-generated investment insights for educational purposes only. 
              Always conduct your own research and consult with financial advisors before making investment decisions.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}