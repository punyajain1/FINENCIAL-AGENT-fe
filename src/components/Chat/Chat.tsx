'use client';

import React, { useState, useEffect, useRef } from 'react';
import { ChatMessage, LoadingState } from '../../types';
import { chatAPI } from '../../services/api';
import { formatTime } from '../../utils/time';

interface ChatProps {
  loading: LoadingState;
  setLoading: React.Dispatch<React.SetStateAction<LoadingState>>;
}

export default function Chat({ loading, setLoading }: ChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    // Add welcome message only on client side
    const welcomeMessage: ChatMessage = {
      id: 'welcome',
      type: 'assistant',
      content: "Hello! I'm your AI financial adviser. I can help you with:\n\n• Market analysis and insights\n• Investment recommendations\n• Technical analysis\n• Portfolio optimization\n• Risk assessment\n• Market trends and news interpretation\n\nWhat would you like to know about your investments today?",
      timestamp: '2025-11-09T00:00:00.000Z', // Static timestamp to prevent hydration issues
    };
    setMessages([welcomeMessage]);
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || loading.chat) return;

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      type: 'user',
      content: inputMessage.trim(),
      timestamp: new Date().toISOString(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsTyping(true);
    setLoading(prev => ({ ...prev, chat: true }));

    try {
      const response = await chatAPI.sendMessage(userMessage.content);
      console.log('Chat API response:', response);
      
      if (response.success) {
        const assistantMessage: ChatMessage = {
          id: `assistant-${Date.now()}`,
          type: 'assistant',
          content: response.data.message,
          timestamp: new Date().toISOString(),
        };
        console.log('Adding assistant message:', assistantMessage);
        setMessages(prev => [...prev, assistantMessage]);
      } else {
        const errorMessage: ChatMessage = {
          id: `error-${Date.now()}`,
          type: 'assistant',
          content: "I apologize, but I'm having trouble processing your request right now. Please try again in a moment.",
          timestamp: new Date().toISOString(),
        };
        setMessages(prev => [...prev, errorMessage]);
      }
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage: ChatMessage = {
        id: `error-${Date.now()}`,
        type: 'assistant',
        content: "I'm currently unable to connect to the server. Please check your connection and try again.",
        timestamp: new Date().toISOString(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
      setLoading(prev => ({ ...prev, chat: false }));
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage(e);
    }
  };

  const clearChat = () => {
    setMessages([]);
    const welcomeMessage: ChatMessage = {
      id: 'welcome-new',
      type: 'assistant',
      content: "Chat cleared! How can I help you with your trading decisions today?",
      timestamp: '2025-11-09T00:00:00.000Z', // Static timestamp
    };
    setMessages([welcomeMessage]);
  };

  // Using imported formatTime from utils

  const suggestedQuestions = [
    "What's the current market sentiment for Bitcoin?",
    "Should I buy more crypto or precious metals right now?",
    "Analyze my portfolio risk distribution",
    "What are the key resistance levels for gold?",
    "Explain the impact of recent economic news on crypto markets",
  ];

  return (
    <section className="bg-white border border-gray-200 rounded-lg p-6 animate-fade-in flex flex-col h-[600px]">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-black">AI Financial Assistant</h2>
        <button
          onClick={clearChat}
          className="px-3 py-1 bg-gray-500 text-white rounded hover:bg-gray-600 transition-colors text-sm"
        >
          Clear Chat
        </button>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto mb-4 border border-gray-200 rounded-lg p-4 bg-gray-50">
        <div className="space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'} animate-slide-in`}
            >
              <div
                className={`max-w-[80%] p-3 rounded-lg ${
                  message.type === 'user'
                    ? 'bg-black text-white'
                    : 'bg-white border border-gray-200'
                }`}
              >
                <div className="whitespace-pre-wrap text-sm leading-relaxed">
                  {message.content}
                </div>
                <div
                  className={`text-xs mt-2 ${
                    message.type === 'user' ? 'text-gray-300' : 'text-gray-500'
                  }`}
                >
                  {formatTime(message.timestamp)}
                </div>
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex justify-start animate-slide-in">
              <div className="bg-white border border-gray-200 p-3 rounded-lg">
                <div className="flex items-center gap-1">
                  <div className="animate-pulse-custom">AI is typing</div>
                  <div className="flex gap-1">
                    <div className="w-1 h-1 bg-gray-400 rounded-full animate-pulse"></div>
                    <div className="w-1 h-1 bg-gray-400 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
                    <div className="w-1 h-1 bg-gray-400 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Questions */}
      {messages.length <= 1 && (
        <div className="mb-4">
          <p className="text-sm text-gray-600 mb-2">Suggested questions:</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {suggestedQuestions.slice(0, 4).map((question, index) => (
              <button
                key={index}
                onClick={() => setInputMessage(question)}
                className="text-left p-2 text-sm border border-gray-200 rounded hover:bg-gray-50 transition-colors"
              >
                {question}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input Form */}
      <form onSubmit={handleSendMessage} className="flex gap-3">
        <textarea
          ref={inputRef}
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask me about market analysis, investment strategies, or any trading questions..."
          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black resize-none"
          rows={2}
          disabled={loading.chat}
        />
        <button
          type="submit"
          disabled={!inputMessage.trim() || loading.chat}
          className="px-6 py-2 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed self-end"
        >
          {loading.chat ? (
            <div className="animate-pulse-custom">...</div>
          ) : (
            '↗️'
          )}
        </button>
      </form>

      <div className="mt-2 text-xs text-gray-500 text-center">
        AI responses are for informational purposes only. Always do your own research before making investment decisions.
      </div>
    </section>
  );
}