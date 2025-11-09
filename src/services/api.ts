import axios from 'axios';
import { API_BASE_URL, API_ENDPOINTS } from '../config/api';
import type { 
  PortfolioResponse, 
  AddAssetRequest, 
  UpdateAssetRequest, 
  AIRecommendation, 
  RecommendationsResponse,
  NewsItem, 
  ChatResponse 
} from '../types';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Portfolio API calls
export const portfolioAPI = {
  getPortfolio: async (): Promise<PortfolioResponse> => {
    const response = await api.get(API_ENDPOINTS.PORTFOLIO);
    return response.data;
  },

  addAsset: async (asset: AddAssetRequest): Promise<PortfolioResponse> => {
    const response = await api.post(API_ENDPOINTS.PORTFOLIO_ADD, asset);
    return response.data;
  },

  updateAsset: async (id: string, data: UpdateAssetRequest): Promise<PortfolioResponse> => {
    const response = await api.put(API_ENDPOINTS.PORTFOLIO_UPDATE(id), data);
    return response.data;
  },

  removeAsset: async (id: string): Promise<{ success: boolean; message: string }> => {
    const response = await api.delete(API_ENDPOINTS.PORTFOLIO_REMOVE(id));
    return response.data;
  },

  analyzeAsset: async (id: string): Promise<{ success: boolean; data: AIRecommendation }> => {
    const response = await api.post(API_ENDPOINTS.PORTFOLIO_ANALYZE(id));
    return response.data;
  },

  getRecommendations: async (): Promise<RecommendationsResponse> => {
    const response = await api.get(API_ENDPOINTS.PORTFOLIO_RECOMMENDATIONS);
    return response.data;
  },
};

// News API calls
export const newsAPI = {
  getNews: async (filters?: { 
    category?: 'crypto' | 'metals'; 
    assetName?: string; 
    sentiment?: 'positive' | 'negative' | 'neutral' 
  }): Promise<{ success: boolean; data: NewsItem[] }> => {
    const response = await api.get(API_ENDPOINTS.NEWS, { params: filters });
    return response.data;
  },
};

// Chat API calls
export const chatAPI = {
  sendMessage: async (message: string, context?: any): Promise<ChatResponse> => {
    const response = await api.post(API_ENDPOINTS.CHAT, { message, context });
    return response.data;
  },
};

export default api;