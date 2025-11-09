import { useState } from 'react';

export interface ErrorState {
  hasError: boolean;
  message: string;
  details?: any;
}

export function useError() {
  const [error, setError] = useState<ErrorState>({ hasError: false, message: '' });

  const setErrorMessage = (message: string, details?: any) => {
    setError({ hasError: true, message, details });
  };

  const clearError = () => {
    setError({ hasError: false, message: '' });
  };

  const handleError = (error: any, fallbackMessage = 'An error occurred') => {
    const message = error?.response?.data?.message || error?.message || fallbackMessage;
    setErrorMessage(message, error);
    console.error('Error:', error);
  };

  return { error, setErrorMessage, clearError, handleError };
}

// Error boundary component
export function ErrorDisplay({ error, onRetry, onDismiss }: { 
  error: ErrorState; 
  onRetry?: () => void;
  onDismiss?: () => void;
}) {
  if (!error.hasError) return null;

  return (
    <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-3">
          <div className="text-red-500 text-lg">⚠️</div>
          <div>
            <h3 className="text-red-800 font-medium mb-1">Error</h3>
            <p className="text-red-700 text-sm">{error.message}</p>
          </div>
        </div>
        <div className="flex gap-2">
          {onRetry && (
            <button
              onClick={onRetry}
              className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 transition-colors text-sm"
            >
              Retry
            </button>
          )}
          {onDismiss && (
            <button
              onClick={onDismiss}
              className="px-3 py-1 bg-gray-500 text-white rounded hover:bg-gray-600 transition-colors text-sm"
            >
              Dismiss
            </button>
          )}
        </div>
      </div>
    </div>
  );
}