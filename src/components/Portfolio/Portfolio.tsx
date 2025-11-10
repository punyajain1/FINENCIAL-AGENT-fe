'use client';

import React, { useState, useEffect } from 'react';
import { Asset, AIRecommendation, RecommendationDetail, LoadingState } from '../../types';
import { portfolioAPI } from '../../services/api';
import { useError, ErrorDisplay } from '../../hooks/useError';

interface PortfolioProps {
  loading: LoadingState;
  setLoading: React.Dispatch<React.SetStateAction<LoadingState>>;
}

export default function Portfolio({ loading, setLoading }: PortfolioProps) {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [recommendations, setRecommendations] = useState<AIRecommendation[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingAsset, setEditingAsset] = useState<string | null>(null);
  const [selectedAssetForAI, setSelectedAssetForAI] = useState<string | null>(null);
  const [assetRecommendations, setAssetRecommendations] = useState<{[key: string]: RecommendationDetail}>({});
  const [newAsset, setNewAsset] = useState({
    assetName: '',
    assetType: 'CRYPTO' as 'CRYPTO' | 'METAL',
    symbol: '',
    amount: 0,
    buyingPrice: 0,
  });
  const [editAmount, setEditAmount] = useState<number>(0);
  const { error, handleError, clearError } = useError();

  // Debug logging
  console.log('Portfolio render - assets state:', assets, 'type:', typeof assets, 'isArray:', Array.isArray(assets));

  useEffect(() => {
    fetchPortfolio();
    fetchRecommendations();
  }, []);

  // Helper functions
  const getAssetUnit = (assetType: string, symbol: string): string => {
    if (assetType === 'CRYPTO') {
      return symbol;
    } else if (assetType === 'METAL') {
      return 'kg';
    }
    return '';
  };

  const getMockPrice = (symbol: string): number => {
    const prices: {[key: string]: number} = {
      'BTC': 95000,
      'ETH': 3200,
      'XAU': 65000,
      'XAG': 800,
      'DOGE': 0.15,
      'ADA': 0.45,
      'SOL': 210,
    };
    return prices[symbol] || 1000;
  };

  const fetchPortfolio = async () => {
    setLoading(prev => ({ ...prev, portfolio: true }));
    clearError();
    try {
      const response = await portfolioAPI.getPortfolio();
      if (response.success && response.data && Array.isArray(response.data)) {
        const enhancedAssets = response.data.map(asset => ({
          ...asset,
          unit: getAssetUnit(asset.assetType, asset.symbol)
        }));
        setAssets(enhancedAssets);
      } else {
        // If API doesn't return expected format, set empty array
        console.warn('Portfolio API returned unexpected data format:', response);
        setAssets([]);
      }
    } catch (err) {
      handleError(err, 'Failed to fetch portfolio data');
      setAssets([
        {
          id: '1',
          assetName: 'Bitcoin',
          assetType: 'CRYPTO',
          symbol: 'BTC',
          amount: 1,
          buyingPrice: 50000,
          currentPrice: 102176,
          priceChange: -79.5648,
          priceChangeAbsolute: -397824,
          totalValue: 102176,
          totalCost: 50000,
          profitLoss: -397824,
          profitLossPercentage: -79.5648,
          unit: 'BTC',
          createdAt: '2025-11-09T12:37:06.393Z',
          updatedAt: '2025-11-09T12:37:31.449Z'
        },
        {
          id: '2',
          assetName: 'Gold',
          assetType: 'METAL',
          symbol: 'XAU',
          amount: 1.5,
          buyingPrice: 2000,
          currentPrice: 65000,
          priceChange: 45.5,
          priceChangeAbsolute: 10500,
          totalValue: 97500,
          totalCost: 3000,
          profitLoss: 94500,
          profitLossPercentage: 3150,
          unit: 'kg',
          createdAt: '2025-11-07T15:30:00Z',
          updatedAt: '2025-11-09T09:15:00Z'
        }
      ]);
    } finally {
      setLoading(prev => ({ ...prev, portfolio: false }));
    }
  };

  const getAssetRecommendation = async (assetId: string) => {
    setLoading(prev => ({ ...prev, aiRecommendation: assetId }));
    try {
      const response = await portfolioAPI.analyzeAsset(assetId);
      if (response.success && response.data) {
        // Handle the backend response structure from your attachment
        const recommendationData = response.data;
        
        // Extract the recommendation data - could be in data.recommendation or data directly
        const recommendation = recommendationData.recommendation || recommendationData;
        
        const formattedRecommendation: RecommendationDetail = {
          id: recommendation.id || `rec-${assetId}`,
          action: recommendation.action as 'BUY' | 'SELL' | 'HOLD',
          reasoning: Array.isArray(recommendation.reasoning) ? recommendation.reasoning : [],
          confidence: recommendation.confidence,
          priceTarget: recommendation.priceTarget || 0,
          riskLevel: recommendation.riskLevel,
          currentPrice: recommendation.currentPrice || 0,
          priceChange7d: recommendation.priceChange7d || 0,
          volatility: recommendation.volatility || 0,
          movingAverage: recommendation.movingAverage || 0,
          sentimentScore: recommendation.sentimentScore || 0,
          sentimentLabel: recommendation.sentimentLabel || 'neutral',
          analysisDate: recommendation.analysisDate || new Date().toISOString()
        };
        
        setAssetRecommendations(prev => ({
          ...prev,
          [assetId]: formattedRecommendation
        }));
      }
    } catch (err) {
      console.error('Error getting asset recommendation:', err);
      const asset = assets.find(a => a.id === assetId);
      if (asset) {
        // Mock data with same structure as backend for fallback
        const mockRecommendation: RecommendationDetail = {
          id: `rec-${assetId}`,
          action: getMockAction(asset.symbol),
          reasoning: getMockReasoning(asset.assetName, asset.symbol),
          confidence: 80,
          priceTarget: asset.currentPrice ? asset.currentPrice * 1.1 : 0,
          riskLevel: asset.assetType === 'CRYPTO' ? 'HIGH' : 'MEDIUM',
          currentPrice: asset.currentPrice,
          priceChange7d: Math.random() * 20 - 10, // Random between -10 and +10
          volatility: asset.assetType === 'CRYPTO' ? 185.98 : 25.5,
          movingAverage: asset.currentPrice ? asset.currentPrice * 0.95 : 0,
          sentimentScore: Math.random() * 2 - 1, // Random between -1 and +1
          sentimentLabel: Math.random() > 0.5 ? 'positive' : 'negative',
          analysisDate: new Date().toISOString()
        };
        setAssetRecommendations(prev => ({
          ...prev,
          [assetId]: mockRecommendation
        }));
      }
    } finally {
      setLoading(prev => ({ ...prev, aiRecommendation: null }));
    }
  };

  const getMockAction = (symbol: string): 'BUY' | 'SELL' | 'HOLD' => {
    const actions: {[key: string]: 'BUY' | 'SELL' | 'HOLD'} = {
      'BTC': 'HOLD',
      'ETH': 'BUY',
      'XAU': 'BUY',
      'XAG': 'HOLD'
    };
    return actions[symbol] || 'HOLD';
  };

  const getMockReasoning = (assetName: string, symbol: string): string[] => {
    const reasoningMap: {[key: string]: string[]} = {
      'BTC': [
        'Bitcoin is showing strong technical resistance at $95,000 level',
        'Market sentiment remains positive with institutional adoption continuing',
        'RSI indicates overbought conditions, suggesting consolidation period',
        'Hold current position and consider taking profits above $100,000'
      ],
      'ETH': [
        'Ethereum is benefiting from increased DeFi and NFT activity',
        'The merge to Proof-of-Stake has improved network efficiency',
        'Strong support at $3,000 level with potential upside to $4,000',
        'Consider accumulating on any dips below $3,100'
      ],
      'XAU': [
        'Gold is showing strength amid economic uncertainty',
        'Central bank purchases continue to support prices',
        'Technical indicators suggest potential breakout above $2,100/oz',
        'Strong hedge against inflation and currency debasement'
      ],
      'XAG': [
        'Silver industrial demand is growing, especially in solar and EV sectors',
        'Gold-to-silver ratio remains historically high, favoring silver',
        'Supply constraints from mining disruptions support prices',
        'Hold current position with potential for outperformance vs gold'
      ]
    };
    return reasoningMap[symbol] || [assetName + ' shows mixed signals in current market conditions'];
  };

  const fetchRecommendations = async () => {
    try {
      const response = await portfolioAPI.getRecommendations();
      if (response.success && response.data) {
        setRecommendations(response.data);
        
        // Create mapping from asset ID to recommendation details for easy access
        const recommendationMap: {[key: string]: RecommendationDetail} = {};
        response.data.forEach(item => {
          recommendationMap[item.portfolio.id] = item.recommendation;
        });
        setAssetRecommendations(recommendationMap);
      }
    } catch (err) {
      console.error('Error fetching recommendations:', err);
      setRecommendations([]);
    }
  };

  const handleAddAsset = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(prev => ({ ...prev, addingAsset: true }));
    clearError();
    try {
      const response = await portfolioAPI.addAsset(newAsset);
      if (response.success && response.data && Array.isArray(response.data)) {
        const enhancedAssets = response.data.map(asset => ({
          ...asset,
          unit: getAssetUnit(asset.assetType, asset.symbol)
        }));
        setAssets(enhancedAssets);
        setNewAsset({ assetName: '', assetType: 'CRYPTO', symbol: '', amount: 0, buyingPrice: 0 });
        setShowAddForm(false);
        fetchRecommendations();
      } else {
        // If response doesn't have proper data structure, refetch portfolio
        fetchPortfolio();
      }
    } catch (err) {
      handleError(err, 'Failed to add asset');
    } finally {
      setLoading(prev => ({ ...prev, addingAsset: false }));
    }
  };

  const handleUpdateAsset = async (id: string) => {
    setLoading(prev => ({ ...prev, updatingAsset: true }));
    try {
      const response = await portfolioAPI.updateAsset(id, { amount: editAmount });
      if (response.success && response.data && Array.isArray(response.data)) {
        const enhancedAssets = response.data.map(asset => ({
          ...asset,
          unit: getAssetUnit(asset.assetType, asset.symbol)
        }));
        setAssets(enhancedAssets);
        setEditingAsset(null);
        fetchRecommendations();
      } else {
        // If response doesn't have proper data structure, refetch portfolio
        fetchPortfolio();
      }
    } catch (err) {
      handleError(err, 'Failed to update asset');
    } finally {
      setLoading(prev => ({ ...prev, updatingAsset: false }));
    }
  };

  const handleRemoveAsset = async (id: string) => {
    setLoading(prev => ({ ...prev, removingAsset: true }));
    try {
      const response = await portfolioAPI.removeAsset(id);
      if (response.success) {
        setAssets(prev => prev.filter(asset => asset.id !== id));
        fetchRecommendations();
      }
    } catch (err) {
      handleError(err, 'Failed to remove asset');
    } finally {
      setLoading(prev => ({ ...prev, removingAsset: false }));
    }
  };

  const getActionIcon = (action: string) => {
    switch (action) {
      case 'BUY': return '📈';
      case 'SELL': return '📉';
      case 'HOLD': return '⏸️';
      default: return '❓';
    }
  };

  const getActionColor = (action: string) => {
    switch (action) {
      case 'BUY': return 'text-green-600 bg-green-50';
      case 'SELL': return 'text-red-600 bg-red-50';
      case 'HOLD': return 'text-yellow-600 bg-yellow-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getTotalPortfolioValue = () => {
    if (!Array.isArray(assets)) return 0;
    return assets.reduce((total, asset) => total + (asset.totalValue || 0), 0);
  };

  const getTotalProfitLoss = () => {
    if (!Array.isArray(assets)) return 0;
    return assets.reduce((total, asset) => total + (asset.profitLoss || 0), 0);
  };

  const getTotalCost = () => {
    if (!Array.isArray(assets)) return 0;
    return assets.reduce((total, asset) => total + (asset.totalCost || 0), 0);
  };

  const getTotalProfitLossPercentage = () => {
    const totalCost = getTotalCost();
    const totalProfitLoss = getTotalProfitLoss();
    if (totalCost === 0) return 0;
    return (totalProfitLoss / totalCost) * 100;
  };

  return (
    <section className="bg-white border border-gray-200 rounded-lg p-6 animate-fade-in">
      <div className="flex justify-between items-center mb-6">
        <div className="flex-1">
          <h2 className="text-2xl font-bold text-black mb-3">Portfolio</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-gray-50 p-3 rounded-lg border border-gray-200">
              <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Total Value</p>
              <p className="text-xl font-bold text-gray-900">${getTotalPortfolioValue().toLocaleString()}</p>
            </div>
            <div className="bg-gray-50 p-3 rounded-lg border border-gray-200">
              <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Total Cost</p>
              <p className="text-xl font-bold text-gray-900">${getTotalCost().toLocaleString()}</p>
            </div>
            <div className={`p-3 rounded-lg border ${getTotalProfitLoss() >= 0 ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
              <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Total Profit/Loss</p>
              <p className={`text-xl font-bold ${getTotalProfitLoss() >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {getTotalProfitLoss() >= 0 ? '+' : ''}${getTotalProfitLoss().toLocaleString()}
                <span className="text-sm ml-2">
                  ({getTotalProfitLoss() >= 0 ? '+' : ''}{getTotalProfitLossPercentage().toFixed(2)}%)
                </span>
              </p>
            </div>
          </div>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="ml-4 px-4 py-2 bg-black text-white rounded hover:bg-gray-800 transition-colors"
          disabled={loading.addingAsset}
        >
          {showAddForm ? 'Cancel' : '+ Add Asset'}
        </button>
      </div>

      <ErrorDisplay 
        error={error} 
        onRetry={fetchPortfolio}
        onDismiss={clearError}
      />

      {showAddForm && (
        <div className="mb-6 p-4 border border-gray-200 rounded-lg bg-gray-50">
          <h3 className="text-lg font-semibold mb-4">Add New Asset</h3>
          <form onSubmit={handleAddAsset} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <input
                type="text"
                placeholder="Asset Name (e.g., Bitcoin)"
                value={newAsset.assetName}
                onChange={(e) => setNewAsset(prev => ({ ...prev, assetName: e.target.value }))}
                className="px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-black"
                required
              />
              <select
                value={newAsset.assetType}
                onChange={(e) => setNewAsset(prev => ({ ...prev, assetType: e.target.value as 'CRYPTO' | 'METAL' }))}
                className="px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-black"
              >
                <option value="CRYPTO">Cryptocurrency</option>
                <option value="METAL">Precious Metal</option>
              </select>
              <input
                type="text"
                placeholder="Symbol (e.g., BTC)"
                value={newAsset.symbol}
                onChange={(e) => setNewAsset(prev => ({ ...prev, symbol: e.target.value.toUpperCase() }))}
                className="px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-black"
                required
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <input
                type="number"
                step="0.00000001"
                placeholder="Amount"
                value={newAsset.amount}
                onChange={(e) => setNewAsset(prev => ({ ...prev, amount: parseFloat(e.target.value) || 0 }))}
                className="px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-black"
                required
              />
              <input
                type="number"
                step="0.01"
                placeholder="Buying Price (per unit)"
                value={newAsset.buyingPrice}
                onChange={(e) => setNewAsset(prev => ({ ...prev, buyingPrice: parseFloat(e.target.value) || 0 }))}
                className="px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-black"
                required
              />
              <button
                type="submit"
                disabled={loading.addingAsset}
                className="px-4 py-2 bg-black text-white rounded hover:bg-gray-800 transition-colors disabled:opacity-50"
              >
                {loading.addingAsset ? '...' : 'Add'}
              </button>
            </div>
          </form>
        </div>
      )}

      {loading.portfolio ? (
        <div className="flex justify-center py-8">
          <div className="animate-pulse-custom">Loading portfolio...</div>
        </div>
      ) : (
        <div className="grid gap-4">
          {(() => {
            console.log('Assets state:', assets, 'Type:', typeof assets, 'Is Array:', Array.isArray(assets));
            if (!Array.isArray(assets) || assets.length === 0) {
              return <p className="text-gray-500 text-center py-8">No assets in portfolio. Add your first asset to get started.</p>;
            }
            return assets.map((asset) => (
              <div key={asset.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <h3 className="text-lg font-semibold">{asset.assetName}</h3>
                        <span className="px-2 py-1 bg-gray-100 rounded text-sm font-mono">{asset.symbol}</span>
                        <span className={`px-2 py-1 rounded text-xs ${asset.assetType === 'CRYPTO' ? 'bg-blue-100 text-blue-800' : 'bg-yellow-100 text-yellow-800'}`}>
                          {asset.assetType}
                        </span>
                      </div>
                      <button
                        onClick={() => {
                          if (selectedAssetForAI === asset.id) {
                            setSelectedAssetForAI(null);
                          } else {
                            setSelectedAssetForAI(asset.id);
                            getAssetRecommendation(asset.id);
                          }
                        }}
                        disabled={loading.aiRecommendation === asset.id}
                        className={`px-3 py-1 rounded text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                          selectedAssetForAI === asset.id 
                            ? 'bg-purple-100 text-purple-800 border border-purple-300' 
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        {loading.aiRecommendation === asset.id ? '🔄 Analyzing...' : '🤖 AI Analysis'}
                      </button>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-3">
                      <div>
                        <label className="text-xs text-gray-500 uppercase tracking-wide">Holdings</label>
                        {editingAsset === asset.id ? (
                          <div className="flex items-center gap-2">
                            <input
                              type="number"
                              step="0.00000001"
                              value={editAmount}
                              onChange={(e) => setEditAmount(parseFloat(e.target.value) || 0)}
                              className="w-24 px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-black text-sm"
                              autoFocus
                            />
                            <span className="text-sm text-gray-600">{asset.unit}</span>
                          </div>
                        ) : (
                          <div className="font-mono text-lg">
                            {asset.amount.toLocaleString()} {asset.unit}
                          </div>
                        )}
                      </div>
                      <div>
                        <label className="text-xs text-gray-500 uppercase tracking-wide">Buying Price</label>
                        <div className="font-mono text-lg">
                          ${asset.buyingPrice?.toLocaleString() || 'N/A'}
                        </div>
                      </div>
                      <div>
                        <label className="text-xs text-gray-500 uppercase tracking-wide">Current Price</label>
                        <div className="font-mono text-lg">
                          ${asset.currentPrice?.toLocaleString() || 'N/A'}
                        </div>
                      </div>
                      <div>
                        <label className="text-xs text-gray-500 uppercase tracking-wide">Total Value</label>
                        <div className="font-mono text-lg font-semibold text-green-600">
                          ${asset.totalValue?.toLocaleString() || 'N/A'}
                        </div>
                      </div>
                      <div>
                        <label className="text-xs text-gray-500 uppercase tracking-wide">Profit/Loss</label>
                        <div className={`font-mono text-lg font-semibold ${asset.profitLoss >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {asset.profitLoss >= 0 ? '+' : ''}${asset.profitLoss?.toLocaleString() || 'N/A'}
                          <span className="text-sm ml-1">
                            ({asset.profitLossPercentage >= 0 ? '+' : ''}{asset.profitLossPercentage?.toFixed(2)}%)
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex gap-2 mb-3">
                      {editingAsset === asset.id ? (
                        <>
                          <button
                            onClick={() => handleUpdateAsset(asset.id)}
                            disabled={loading.updatingAsset}
                            className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 transition-colors text-sm"
                          >
                            Save
                          </button>
                          <button
                            onClick={() => setEditingAsset(null)}
                            className="px-3 py-1 bg-gray-500 text-white rounded hover:bg-gray-600 transition-colors text-sm"
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <button
                          onClick={() => {
                            setEditingAsset(asset.id);
                            setEditAmount(asset.amount);
                          }}
                          className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors text-sm"
                        >
                          Edit Amount
                        </button>
                      )}
                    </div>

                    {selectedAssetForAI === asset.id && (
                      <div className="mt-4 p-4 bg-purple-50 border border-purple-200 rounded-lg">
                        {loading.aiRecommendation === asset.id ? (
                          <div className="flex items-center justify-center py-8">
                            <div className="animate-pulse-custom text-purple-700">
                              <span className="text-2xl mr-2">🤖</span>
                              Analyzing asset with AI...
                            </div>
                          </div>
                        ) : assetRecommendations[asset.id] ? (
                          <>
                            <div className="flex items-center gap-2 mb-3">
                              <span className="text-lg">🤖</span>
                              <h4 className="font-semibold text-purple-800">AI Recommendation</h4>
                              <span className={`px-2 py-1 rounded text-xs font-semibold ${getActionColor(assetRecommendations[asset.id].action)}`}>
                                {getActionIcon(assetRecommendations[asset.id].action)} {assetRecommendations[asset.id].action}
                              </span>
                            </div>
                            
                            {/* Key Metrics Grid */}
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
                              {assetRecommendations[asset.id].confidence && (
                                <div className="bg-white p-2 rounded border">
                                  <div className="text-xs text-gray-500 uppercase tracking-wide">Confidence</div>
                                  <div className="font-semibold text-purple-700">{assetRecommendations[asset.id].confidence}%</div>
                                </div>
                              )}
                              {assetRecommendations[asset.id].priceTarget && (
                                <div className="bg-white p-2 rounded border">
                                  <div className="text-xs text-gray-500 uppercase tracking-wide">Price Target</div>
                                  <div className="font-semibold text-green-600">${assetRecommendations[asset.id].priceTarget?.toLocaleString()}</div>
                                </div>
                              )}
                              {assetRecommendations[asset.id].riskLevel && (
                                <div className="bg-white p-2 rounded border">
                                  <div className="text-xs text-gray-500 uppercase tracking-wide">Risk Level</div>
                                  <div className={`font-semibold ${assetRecommendations[asset.id].riskLevel === 'HIGH' ? 'text-red-600' : assetRecommendations[asset.id].riskLevel === 'MEDIUM' ? 'text-yellow-600' : 'text-green-600'}`}>
                                    {assetRecommendations[asset.id].riskLevel}
                                  </div>
                                </div>
                              )}
                              {assetRecommendations[asset.id].priceChange7d && (
                                <div className="bg-white p-2 rounded border">
                                  <div className="text-xs text-gray-500 uppercase tracking-wide">7d Change</div>
                                  <div className={`font-semibold ${assetRecommendations[asset.id].priceChange7d! > 0 ? 'text-green-600' : 'text-red-600'}`}>
                                    {assetRecommendations[asset.id].priceChange7d! > 0 ? '+' : ''}{assetRecommendations[asset.id].priceChange7d?.toFixed(2)}%
                                  </div>
                                </div>
                              )}
                            </div>

                            {/* Additional Metrics */}
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-3">
                              {assetRecommendations[asset.id].volatility && (
                                <div className="bg-white p-2 rounded border">
                                  <div className="text-xs text-gray-500 uppercase tracking-wide">Volatility</div>
                                  <div className="font-semibold text-blue-600">{assetRecommendations[asset.id].volatility?.toFixed(2)}</div>
                                </div>
                              )}
                              {assetRecommendations[asset.id].movingAverage && (
                                <div className="bg-white p-2 rounded border">
                                  <div className="text-xs text-gray-500 uppercase tracking-wide">Moving Average</div>
                                  <div className="font-semibold text-gray-700">${assetRecommendations[asset.id].movingAverage?.toLocaleString()}</div>
                                </div>
                              )}
                              {assetRecommendations[asset.id].sentimentScore && (
                                <div className="bg-white p-2 rounded border">
                                  <div className="text-xs text-gray-500 uppercase tracking-wide">Sentiment</div>
                                  <div className={`font-semibold ${assetRecommendations[asset.id].sentimentScore! > 0 ? 'text-green-600' : 'text-red-600'}`}>
                                    {assetRecommendations[asset.id].sentimentLabel || 'Neutral'} ({assetRecommendations[asset.id].sentimentScore?.toFixed(2)})
                                  </div>
                                </div>
                              )}
                            </div>

                            {/* Reasoning Section */}
                            <div className="bg-white p-3 rounded border">
                              <div className="text-xs text-gray-500 uppercase tracking-wide mb-2">Analysis</div>
                              <div className="text-sm text-gray-700">
                                {assetRecommendations[asset.id].reasoning && Array.isArray(assetRecommendations[asset.id].reasoning) ? (
                                  assetRecommendations[asset.id].reasoning.map((reason, index) => (
                                    <p key={index} className="mb-1">• {reason}</p>
                                  ))
                                ) : (
                                  <p className="mb-1">• Analysis in progress...</p>
                                )}
                              </div>
                            </div>

                            {/* Analysis Date */}
                            {assetRecommendations[asset.id].analysisDate && (
                              <div className="mt-2 text-xs text-gray-500">
                                Analysis Date: {new Date(assetRecommendations[asset.id].analysisDate!).toLocaleString()}
                              </div>
                            )}
                          </>
                        ) : (
                          <div className="flex items-center justify-center py-8 text-gray-500">
                            Click "AI Analysis" to get recommendations
                          </div>
                        )}
                      </div>
                    )}

                    <p className="text-gray-500 text-sm mt-3">
                      Added: {new Date(asset.createdAt).toLocaleDateString()} | 
                      Updated: {new Date(asset.updatedAt).toLocaleDateString()}
                    </p>
                  </div>
                  
                  <div className="ml-4">
                    <button
                      onClick={() => handleRemoveAsset(asset.id)}
                      disabled={loading.removingAsset}
                      className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 transition-colors text-sm"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ));
          })()}
        </div>
      )}
    </section>
  );
}
