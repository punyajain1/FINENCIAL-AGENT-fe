'use client';

import React, { useState, useEffect, useRef } from 'react';
import { NewsItem, LoadingState, NewsSummary, NewsWebSocketMessage } from '../../types';
import { newsAPI } from '../../services/api';
import { getNewsWebSocket, WebSocketStatus } from '../../services/websocket';

interface NewsProps {
  loading: LoadingState;
  setLoading: React.Dispatch<React.SetStateAction<LoadingState>>;
}

export default function News({ loading, setLoading }: NewsProps) {
  const [newsItems, setNewsItems] = useState<NewsItem[]>([]);
  const [allNewsItems, setAllNewsItems] = useState<NewsItem[]>([]); // Store all news for filtering
  const [summary, setSummary] = useState<NewsSummary | null>(null);
  const [wsStatus, setWsStatus] = useState<WebSocketStatus>('disconnected');
  const [connectedClients, setConnectedClients] = useState<number>(0);
  const [lastUpdate, setLastUpdate] = useState<string>('');
  const wsRef = useRef<ReturnType<typeof getNewsWebSocket> | null>(null);
  const [filters, setFilters] = useState({
    category: '' as '' | 'crypto' | 'metals',
    assetName: '',
    sentiment: '' as '' | 'positive' | 'negative' | 'neutral',
  });

  // Initialize WebSocket connection
  useEffect(() => {
    const ws = getNewsWebSocket();
    wsRef.current = ws;

    // Subscribe to status changes
    const unsubscribeStatus = ws.onStatusChange((status) => {
      setWsStatus(status);
      console.log('[News Component] WebSocket status:', status);
    });

    // Subscribe to news updates
    const unsubscribeNews = ws.on('news_update', (message: NewsWebSocketMessage) => {
      console.log('[News Component] Received news update:', message);
      if (message.data?.news) {
        // Normalize news items before storing
        const normalizedNews = message.data.news.map(normalizeNewsItem);
        setAllNewsItems(normalizedNews);
        setLastUpdate(new Date().toLocaleTimeString());
      }
      if (message.data?.connectedClients !== undefined) {
        setConnectedClients(message.data.connectedClients);
      }
    });

    // Subscribe to news summary
    const unsubscribeSummary = ws.on('news_summary', (message: NewsWebSocketMessage) => {
      console.log('[News Component] Received news summary:', message);
      if (message.data?.summary) {
        setSummary(message.data.summary);
      }
    });

    // Subscribe to connection messages
    const unsubscribeConnection = ws.on('connection', (message: NewsWebSocketMessage) => {
      console.log('[News Component] Connection message:', message);
      if (message.data?.connectedClients !== undefined) {
        setConnectedClients(message.data.connectedClients);
      }
    });

    // Connect to WebSocket
    ws.connect();

    // Cleanup on unmount
    return () => {
      unsubscribeStatus();
      unsubscribeNews();
      unsubscribeSummary();
      unsubscribeConnection();
      // Don't disconnect here to allow reconnection across component mounts
    };
  }, []);

  // Initial fetch from REST API
  useEffect(() => {
    fetchNews();
  }, []);

  // Helper function to normalize news items with sentiment object to simple format
  const normalizeNewsItem = (item: NewsItem): NewsItem => {
    // If sentiment is an object, extract the label and confidence
    if (typeof item.sentiment === 'object' && item.sentiment !== null) {
      console.log('[News] Normalizing sentiment from object:', item.sentiment, 'to label:', item.sentiment.label, 'confidence:', item.sentiment.confidence);
      return {
        ...item,
        sentiment: item.sentiment.label,
        // Use confidence (0-1 range) instead of score (which can be negative)
        sentimentScore: item.sentiment.confidence,
      };
    }
    return item;
  };

  // Apply filters whenever allNewsItems or filters change
  useEffect(() => {
    applyFilters();
  }, [allNewsItems, filters]);

  // Apply filters whenever allNewsItems or filters change
  useEffect(() => {
    applyFilters();
  }, [allNewsItems, filters]);

  const applyFilters = () => {
    // News items are already normalized when fetched, just apply filters
    let filtered = [...allNewsItems];

    if (filters.category) {
      filtered = filtered.filter(item => item.category === filters.category);
    }

    if (filters.sentiment) {
      filtered = filtered.filter(item => {
        const sentiment = typeof item.sentiment === 'object' ? item.sentiment.label : item.sentiment;
        return sentiment === filters.sentiment;
      });
    }

    if (filters.assetName) {
      const searchTerm = filters.assetName.toLowerCase();
      filtered = filtered.filter(item => 
        item.title?.toLowerCase().includes(searchTerm) ||
        item.description?.toLowerCase().includes(searchTerm) ||
        item.relatedAssets?.some(asset => asset.toLowerCase().includes(searchTerm))
      );
    }

    setNewsItems(filtered);
  };

  const fetchNews = async () => {
    setLoading(prev => ({ ...prev, news: true }));
    try {
      const response = await newsAPI.getNews();
      if (response.success) {
        // Normalize news items before storing
        const normalizedNews = response.data.map(normalizeNewsItem);
        setAllNewsItems(normalizedNews);
        setLastUpdate(new Date().toLocaleTimeString());
      }
    } catch (error) {
      console.error('Error fetching news:', error);
      // Fallback to mock data when API is not available
      const mockData = [
        {
          id: "ab95c28c-17b6-4207-96db-9a04e33ac489",
          title: "Pursuing the Long Game with Coupon Credits, New Elite Status, and More [Week in Review]",
          description: "Last night, I fell victim to the coupon creep. No, that isn't a person lurking in the shadows with a fistful of coupons, but rather that we way overuse the easy...",
          content: "Sample news content about market trends and analysis...",
          source: "FrequentMiler.com",
          author: "Nick Reyes",
          publishedAt: "2025-11-09T11:45:50.000Z",
          sentiment: "neutral" as const,
          sentimentScore: 0.0,
          category: "crypto" as const,
          url: "https://frequentmiler.com/pursuing-the-long-game-with-coupon-credits-new-elite-status-and-more-week-in-review/",
          imageUrl: "https://frequentmiler.com/wp-content/uploads/2017/10/Chess.jpg",
          relatedAssets: []
        }
      ];
      setAllNewsItems(mockData);
    } finally {
      setLoading(prev => ({ ...prev, news: false }));
    }
  };

  const triggerManualFetch = async () => {
    try {
      setLoading(prev => ({ ...prev, news: true }));
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3000'}/api/news/trigger-fetch`, {
        method: 'POST',
      });
      const result = await response.json();
      console.log('[News Component] Manual fetch triggered:', result);
      
      // The news will arrive via WebSocket, so we just need to show a success message
      if (result.success) {
        setLastUpdate('Fetching...');
      }
    } catch (error) {
      console.error('Error triggering manual fetch:', error);
    } finally {
      setLoading(prev => ({ ...prev, news: false }));
    }
  };

  const getStatusColor = (status: WebSocketStatus): string => {
    switch (status) {
      case 'connected': return 'bg-green-500';
      case 'connecting': return 'bg-yellow-500';
      case 'disconnected': return 'bg-gray-500';
      case 'error': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusText = (status: WebSocketStatus): string => {
    switch (status) {
      case 'connected': return 'Live';
      case 'connecting': return 'Connecting';
      case 'disconnected': return 'Offline';
      case 'error': return 'Error';
      default: return 'Unknown';
    }
  };

  const getSentimentColor = (sentiment: string | { label: string }) => {
    const sentimentLabel = typeof sentiment === 'object' ? sentiment.label : sentiment;
    switch (sentimentLabel) {
      case 'positive': return 'text-green-600 bg-green-50';
      case 'negative': return 'text-red-600 bg-red-50';
      case 'neutral': return 'text-gray-600 bg-gray-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getSentimentIcon = (sentiment: string | { label: string }) => {
    const sentimentLabel = typeof sentiment === 'object' ? sentiment.label : sentiment;
    switch (sentimentLabel) {
      case 'positive': return '📈';
      case 'negative': return '📉';
      case 'neutral': return '📊';
      default: return '📰';
    }
  };

  const getSentimentLabel = (sentiment: string | { label: string }): string => {
    return typeof sentiment === 'object' ? sentiment.label : sentiment;
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'Unknown date';
    
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return 'Invalid date';
    
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 60) {
      return `${diffInMinutes} minutes ago`;
    } else if (diffInMinutes < 1440) {
      return `${Math.floor(diffInMinutes / 60)} hours ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  const clearFilters = () => {
    setFilters({ category: '', assetName: '', sentiment: '' });
  };

  return (
    <section className="bg-white border border-gray-200 rounded-lg p-6 animate-fade-in">
      {/* Header with WebSocket Status */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-4">
          <h2 className="text-2xl font-bold text-black">Market News</h2>
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${getStatusColor(wsStatus)} animate-pulse`}></div>
            <span className="text-sm text-gray-600">{getStatusText(wsStatus)}</span>
            {connectedClients > 0 && (
              <span className="text-xs text-gray-500">({connectedClients} viewer{connectedClients !== 1 ? 's' : ''})</span>
            )}
          </div>
          {lastUpdate && (
            <span className="text-xs text-gray-500">
              Last updated: {lastUpdate}
            </span>
          )}
        </div>
        <div className="flex gap-2">
          <button
            onClick={triggerManualFetch}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors text-sm"
            disabled={loading.news || wsStatus !== 'connected'}
            title="Manually trigger news fetch from backend"
          >
            {loading.news ? '⏳ Fetching...' : '🔄 Fetch Now'}
          </button>
          <button
            onClick={fetchNews}
            className="px-4 py-2 bg-black text-white rounded hover:bg-gray-800 transition-colors"
            disabled={loading.news}
          >
            {loading.news ? 'Refreshing...' : '🔄 Refresh'}
          </button>
        </div>
      </div>

      {/* News Summary Stats */}
      {summary && (
        <div className="mb-6 p-4 bg-linear-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-200">
          <h3 className="font-semibold mb-3 text-gray-800">News Summary</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-800">{summary.total}</div>
              <div className="text-xs text-gray-600">Total Articles</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{summary.byCategory.crypto}</div>
              <div className="text-xs text-gray-600">Crypto News</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-yellow-600">{summary.byCategory.metals}</div>
              <div className="text-xs text-gray-600">Metal News</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">{summary.recentCount}</div>
              <div className="text-xs text-gray-600">Recent (24h)</div>
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-blue-200">
            <div className="flex justify-center gap-6">
              <div className="flex items-center gap-2">
                <span className="text-green-600">📈</span>
                <span className="text-sm">Positive: <strong>{summary.bySentiment.positive}</strong></span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-gray-600">📊</span>
                <span className="text-sm">Neutral: <strong>{summary.bySentiment.neutral}</strong></span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-red-600">📉</span>
                <span className="text-sm">Negative: <strong>{summary.bySentiment.negative}</strong></span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="mb-6 p-4 border border-gray-200 rounded-lg bg-gray-50">
        <div className="flex flex-wrap items-center gap-4 mb-4">
          <h3 className="font-semibold">Filters:</h3>
          <select
            value={filters.category}
            onChange={(e) => setFilters(prev => ({ ...prev, category: e.target.value as any }))}
            className="px-3 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-black text-sm"
          >
            <option value="">All Categories</option>
            <option value="crypto">Cryptocurrency</option>
            <option value="metals">Precious Metals</option>
          </select>
          <select
            value={filters.sentiment}
            onChange={(e) => setFilters(prev => ({ ...prev, sentiment: e.target.value as any }))}
            className="px-3 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-black text-sm"
          >
            <option value="">All Sentiments</option>
            <option value="positive">Positive</option>
            <option value="negative">Negative</option>
            <option value="neutral">Neutral</option>
          </select>
          <input
            type="text"
            placeholder="Search by asset name..."
            value={filters.assetName}
            onChange={(e) => setFilters(prev => ({ ...prev, assetName: e.target.value }))}
            className="px-3 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-black text-sm"
          />
          <button
            onClick={clearFilters}
            className="px-3 py-1 bg-gray-500 text-white rounded hover:bg-gray-600 transition-colors text-sm"
          >
            Clear Filters
          </button>
        </div>
        {(filters.category || filters.assetName || filters.sentiment) && (
          <div className="flex flex-wrap gap-2">
            {filters.category && (
              <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs">
                Category: {filters.category}
              </span>
            )}
            {filters.sentiment && (
              <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded text-xs">
                Sentiment: {filters.sentiment}
              </span>
            )}
            {filters.assetName && (
              <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs">
                Asset: {filters.assetName}
              </span>
            )}
          </div>
        )}
      </div>

      {loading.news ? (
        <div className="flex justify-center py-8">
          <div className="animate-pulse-custom">Loading news...</div>
        </div>
      ) : (
        <div className="space-y-4">
          {newsItems.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No news items found. Try adjusting your filters.</p>
          ) : (
            newsItems.map((item) => (
              <article
                key={item.id}
                className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => window.open(item.url, '_blank')}
              >
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center gap-3">
                    <span className={`px-2 py-1 rounded text-xs ${item.category === 'crypto' ? 'bg-blue-100 text-blue-800' : 'bg-yellow-100 text-yellow-800'}`}>
                      {item.category && typeof item.category === 'string' ? item.category.toUpperCase() : 'NEWS'}
                    </span>
                    <div className={`px-2 py-1 rounded flex items-center gap-1 text-xs ${getSentimentColor(item.sentiment || 'neutral')}`}>
                      <span>{getSentimentIcon(item.sentiment || 'neutral')}</span>
                      {getSentimentLabel(item.sentiment || 'neutral').toUpperCase()}
                      <span className="font-mono">({((item.sentimentScore || 0) * 100).toFixed(0)}%)</span>
                    </div>
                  </div>
                  <time className="text-gray-500 text-sm">
                    {formatDate(item.publishedAt || '')}
                  </time>
                </div>

                <h3 className="text-lg font-semibold mb-2 text-black hover:text-gray-700 transition-colors">
                  {item.title || 'Untitled News Item'}
                </h3>

                <p className="text-gray-600 mb-3 line-clamp-3">
                  {item.description || 'No description available.'}
                </p>

                {item.relatedAssets && item.relatedAssets.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    <span className="text-sm text-gray-500 mr-2">Related assets:</span>
                    {item.relatedAssets.map((asset, index) => (
                      <span key={index} className="px-2 py-1 bg-gray-100 rounded text-xs font-mono">
                        {asset}
                      </span>
                    ))}
                  </div>
                )}

                <div className="mt-3 pt-3 border-t border-gray-100">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500">Click to read full article</span>
                    <div className="text-sm text-gray-400">
                      External link ↗
                    </div>
                  </div>
                </div>
              </article>
            ))
          )}
        </div>
      )}

      {newsItems.length > 0 && (
        <div className="mt-6 text-center">
          <p className="text-gray-500 text-sm">
            Showing {newsItems.length} news item{newsItems.length !== 1 ? 's' : ''}
          </p>
        </div>
      )}
    </section>
  );
}