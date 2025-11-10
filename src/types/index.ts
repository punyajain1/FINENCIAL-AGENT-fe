export interface Asset {
  id: string;
  assetName: string;
  assetType: 'CRYPTO' | 'METAL';
  symbol: string;
  amount: number;
  buyingPrice: number; // Price at which the asset was purchased
  currentPrice: number; // Current market price
  priceChange: number; // Price change amount
  priceChangeAbsolute: number; // Absolute price change
  totalValue: number; // Current total value
  totalCost: number; // Total cost of purchase
  profitLoss: number; // Profit or loss amount
  profitLossPercentage: number; // Profit or loss percentage
  unit?: string; // For display purposes (BTC, kg, oz, etc.)
  createdAt: string;
  updatedAt: string;
}

export interface PortfolioSummary {
  totalCurrentValue: number;
  totalCost: number;
  totalProfitLoss: number;
  totalProfitLossPercentage: number;
}

export interface PortfolioResponse {
  success: boolean;
  data: Asset[];
  count: number;
  summary: PortfolioSummary;
  message?: string;
}

export interface AddAssetRequest {
  assetName: string;
  assetType: 'CRYPTO' | 'METAL';
  symbol: string;
  amount: number;
  buyingPrice: number;
}

export interface UpdateAssetRequest {
  amount: number;
}

export interface RecommendationDetail {
  id: string;
  action: 'BUY' | 'SELL' | 'HOLD';
  reasoning: string[];
  confidence: number;
  priceTarget: number;
  riskLevel: string;
  currentPrice: number;
  priceChange7d: number;
  volatility: number;
  movingAverage: number;
  sentimentScore: number;
  sentimentLabel: string;
  analysisDate: string;
}

export interface PortfolioAsset {
  id: string;
  assetName: string;
  symbol: string;
  assetType: string;
  amount: number;
}

export interface AIRecommendation {
  portfolio: PortfolioAsset;
  recommendation: RecommendationDetail;
}

export interface RecommendationsResponse {
  success: boolean;
  data: AIRecommendation[];
  count: number;
}

export interface NewsItem {
  id: string;
  title: string;
  description: string;
  content?: string;
  source?: string;
  author?: string;
  url: string;
  imageUrl?: string;
  publishedAt: string;
  sentiment: 'positive' | 'negative' | 'neutral' | {
    score: number;
    label: 'positive' | 'negative' | 'neutral';
    confidence: number;
  };
  sentimentScore: number;
  category: 'crypto' | 'metals';
  relatedAssets?: string[];
  assetType?: string;
  relevanceScore?: number;
}

export interface NewsSummary {
  total: number;
  byCategory: {
    crypto: number;
    metals: number;
  };
  bySentiment: {
    positive: number;
    negative: number;
    neutral: number;
  };
  recentCount: number;
}

export interface NewsWebSocketMessage {
  type: 'news_update' | 'news_summary' | 'connection' | 'pong';
  timestamp: string;
  data?: {
    news?: NewsItem[];
    summary?: NewsSummary;
    message?: string;
    connectedClients?: number;
  };
}

export interface ChatMessage {
  id: string;
  type: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface ChatResponse {
  success: boolean;
  data: {
    message: string;
    confidence?: number;
    recommendations?: AIRecommendation[];
  };
}

export interface LoadingState {
  portfolio: boolean;
  news: boolean;
  chat: boolean;
  addingAsset: boolean;
  updatingAsset: boolean;
  removingAsset: boolean;
  aiRecommendation: string | null; // Asset ID that is currently loading AI recommendation
}