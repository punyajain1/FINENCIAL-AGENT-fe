# Financial Adviser Frontend

This is a Next.js application for an AI-powered financial adviser that manages cryptocurrency and precious metals portfolios.

## Project Structure

- **Framework**: Next.js 15 with App Router
- **Styling**: Tailwind CSS with custom black/white theme
- **Language**: TypeScript
- **HTTP Client**: Axios for API calls
- **Components**: Modular React components with proper error handling

## Key Features

1. **Portfolio Management**: Add, update, remove assets with AI recommendations
2. **News Feed**: Real-time news with sentiment analysis and filtering
3. **AI Chat Assistant**: Interactive chat for investment advice
4. **Responsive Design**: Mobile-first with clean minimalistic UI

## Development Notes

- Uses dynamic imports to prevent hydration issues
- Client-side only rendering for components with time-sensitive data
- Proper error boundaries and loading states
- TypeScript interfaces for type safety
- Environment variables for API configuration

## Architecture

- `src/app/`: Next.js App Router pages and layout
- `src/components/`: Reusable React components
- `src/services/`: API service layer with Axios
- `src/types/`: TypeScript type definitions
- `src/utils/`: Utility functions for time formatting, etc.
- `src/hooks/`: Custom React hooks for error handling

## API Integration

The frontend expects a REST API backend with endpoints for:
- Portfolio management (GET, POST, PUT, DELETE)
- News feed with filtering capabilities
- AI chat interface for investment advice

## Running the Project

```bash
npm run dev    # Development server
npm run build  # Production build
npm run start  # Production server
```

## Environment Variables

Configure `.env.local`:
```
NEXT_PUBLIC_API_BASE_URL=http://localhost:3001
```