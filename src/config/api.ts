// API Configuration
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3001';
export const WS_BASE_URL = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:3001';

export const API_ENDPOINTS = {
  PORTFOLIO: '/api/portfolio',
  PORTFOLIO_ADD: '/api/portfolio/add',
  PORTFOLIO_UPDATE: (id: string) => `/api/portfolio/update/${id}`,
  PORTFOLIO_REMOVE: (id: string) => `/api/portfolio/remove/${id}`,
  PORTFOLIO_ANALYZE: (id: string) => `/api/portfolio/analyze/${id}`,
  PORTFOLIO_RECOMMENDATIONS: '/api/portfolio/recommendations',
  NEWS: '/api/news',
  NEWS_TRIGGER_FETCH: '/api/news/trigger-fetch',
  CHAT: '/api/chat',
} as const;

export const WS_ENDPOINTS = {
  NEWS: '/ws/news',
} as const;
