# Financial Adviser Frontend

A minimalistic single-page website frontend for an AI-powered financial adviser that manages cryptocurrency and precious metals portfolios with real-time data and AI-generated insights.

## 🚀 Features

### Portfolio Management
- **Asset Management**: Add, update, and remove cryptocurrency and precious metals holdings
- **Real-time Data**: Display current prices and portfolio values
- **AI Recommendations**: Get AI-generated investment recommendations with confidence scores
- **Risk Analysis**: View risk levels and action recommendations (BUY/HOLD/SELL)
- **Asset Types**: Support for both cryptocurrencies and precious metals

### News Feed
- **Real-time News**: Latest news for cryptocurrencies and precious metals
- **Sentiment Analysis**: Automatic sentiment labeling (positive/negative/neutral)
- **Smart Filtering**: Filter by asset type, name, and sentiment
- **Related Assets**: See which assets are mentioned in news articles
- **Publication Dates**: Track when news was published with relative timestamps

### AI Assistant
- **Interactive Chat**: Ask investment questions about crypto and precious metals
- **Market Insights**: Get technical analysis and market insights
- **Personalized Advice**: Receive investment advice based on your portfolio
- **Conversation History**: View previous conversations with the AI
- **Suggested Questions**: Quick-start prompts for common investment queries

## 🎨 Design

- **Minimalistic Black & White Theme**: Clean #000000 and #FFFFFF color scheme
- **Modern Typography**: Clear hierarchy with Inter font family
- **Responsive Design**: Mobile-first approach with fluid layouts
- **Smooth Animations**: Subtle transitions and loading states
- **Professional Dashboard**: Financial trading interface aesthetic
- **Accessible UI**: Clear navigation and user-friendly interactions

## 🛠 Tech Stack

- **Framework**: Next.js 15 with App Router
- **Styling**: Tailwind CSS
- **Language**: TypeScript
- **HTTP Client**: Axios
- **Development**: ESLint, PostCSS

## 📦 Installation

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Set up environment variables**:
   ```bash
   # Create .env.local file with:
   NEXT_PUBLIC_API_BASE_URL=http://localhost:3001
   ```

3. **Start the development server**:
   ```bash
   npm run dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
