# Solana Pay - Next.js Application

A modern, scalable Solana payment application built with Next.js, featuring embedded wallets, OTP authentication, and fiat offramping capabilities.

## 🚀 Features

### Core Functionality
- **Payment Link Generation**: Create unique payment links with QR codes
- **Embedded Wallets**: Privy-powered embedded Solana wallets with OTP authentication
- **Real-time SMS**: Twilio integration for payment notifications
- **Secure Transactions**: Solana blockchain integration for fast, low-cost payments

### Financial Features
- **Wallet Dashboard**: View balances and transaction history
- **Peer-to-Peer Transfers**: Send funds between Solana wallets
- **Fiat Offramping**: Coinbase integration for crypto-to-fiat conversion
- **Transaction Tracking**: Complete audit trail of all transactions

### Technical Features
- **Next.js 15**: Latest React framework with App Router
- **TypeScript**: Full type safety and better development experience
- **Tailwind CSS**: Modern, responsive design system
- **Solana Wallet Adapter**: Seamless wallet integration
- **API Routes**: Serverless backend with Next.js API routes

## 🏗️ Architecture

```
solana-pay-nextjs/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── api/               # API routes
│   │   │   ├── generate-payment-link/
│   │   │   ├── payment/[paymentId]/
│   │   │   ├── process-payment/
│   │   │   ├── funds/
│   │   │   └── health/
│   │   ├── dashboard/         # Dashboard page
│   │   ├── pay/[paymentId]/   # Payment page
│   │   ├── layout.tsx         # Root layout
│   │   └── page.tsx           # Home page
│   ├── components/            # React components
│   │   └── WalletContextProvider.tsx
│   └── lib/                   # Backend libraries
│       ├── database.js
│       ├── validation.js
│       ├── solana-transactions.js
│       ├── privy-auth.js
│       └── coinbase-offramp.js
├── public/                    # Static assets
└── package.json
```

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Setup
```bash
npm run setup
# Edit .env.local with your API keys
```

### 3. Start Development Server
```bash
npm run dev
```

### 4. Access the Application
- **Home**: http://localhost:3000
- **Dashboard**: http://localhost:3000/dashboard
- **Payment**: http://localhost:3000/pay/{paymentId}

## 🔧 Configuration

### Environment Variables
Create `.env.local` with the following:

```env
# Server Configuration
PORT=3000
NODE_ENV=development
BASE_URL=http://localhost:3000

# Database
DATABASE_URL=./solana_pay.db

# Solana Configuration
SOLANA_RPC_URL=https://api.devnet.solana.com
SOLANA_NETWORK=devnet

# Privy Configuration
PRIVY_APP_ID=your_privy_app_id
PRIVY_APP_SECRET=your_privy_app_secret

# Twilio Configuration
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_PHONE_NUMBER=your_twilio_phone_number

# Coinbase Configuration
COINBASE_API_KEY=your_coinbase_api_key
COINBASE_API_SECRET=your_coinbase_api_secret

# JWT Secret
JWT_SECRET=your_jwt_secret_key_here
```

## 📱 Usage Flow

### 1. Create Payment Link
1. Visit the home page
2. Enter amount and phone number
3. Generate payment link with QR code
4. SMS is automatically sent to recipient

### 2. Complete Payment
1. Recipient clicks payment link
2. Connects with Privy (OTP authentication)
3. Embedded wallet is created/accessed
4. Payment is processed on Solana blockchain

### 3. Manage Funds
1. Access dashboard with authenticated wallet
2. View balance and transaction history
3. Transfer funds to other wallets
4. Cash out to bank account via Coinbase

## 🛠️ Development

### Available Scripts
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npm run setup        # Setup environment file
```

### API Endpoints
- `POST /api/generate-payment-link` - Create payment requests
- `GET /api/payment/[paymentId]` - Get payment details
- `POST /api/process-payment` - Process payments
- `GET /api/funds` - Get user balance
- `GET /api/health` - Health check

### Technology Stack
- **Frontend**: Next.js 15, React 19, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes, SQLite, Node.js
- **Blockchain**: Solana Web3.js, Solana Pay
- **Authentication**: Privy embedded wallets
- **Payments**: Twilio SMS, Coinbase offramping
- **Wallets**: Solana Wallet Adapter

## 🚀 Deployment

### Vercel (Recommended)
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

### Docker
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

## 🔐 Security

- **Input Validation**: Comprehensive data validation with Joi
- **Rate Limiting**: API protection against abuse
- **CORS**: Cross-origin protection
- **Helmet**: Security headers
- **Environment Variables**: Secure configuration management

## 📊 Features Comparison

| Feature | Express Version | Next.js Version |
|---------|----------------|-----------------|
| Framework | Express.js | Next.js 15 |
| Frontend | HTML/CSS/JS | React/TypeScript |
| API | Express Routes | Next.js API Routes |
| Styling | Tailwind CDN | Tailwind CSS |
| Type Safety | JavaScript | TypeScript |
| Performance | Good | Excellent |
| SEO | Limited | Full SSR/SSG |
| Deployment | Manual | Vercel Ready |

## 🎯 Benefits of Next.js Version

### Performance
- **Server-Side Rendering**: Better SEO and initial load times
- **Static Generation**: Pre-built pages for maximum performance
- **Image Optimization**: Automatic image optimization
- **Code Splitting**: Automatic code splitting for smaller bundles

### Developer Experience
- **TypeScript**: Full type safety and better IntelliSense
- **Hot Reload**: Instant feedback during development
- **Built-in CSS**: No need for external CSS frameworks
- **API Routes**: No separate backend server needed

### Production Ready
- **Vercel Integration**: One-click deployment
- **Edge Functions**: Global edge deployment
- **Analytics**: Built-in performance monitoring
- **Security**: Automatic security headers and optimizations

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the documentation
- Review the API endpoints

## 🗺️ Roadmap

- [ ] Real Privy integration (currently using mock)
- [ ] Advanced analytics dashboard
- [ ] Webhook integrations
- [ ] Mobile app development
- [ ] DeFi integration
- [ ] NFT payment support
- [ ] Multi-currency support
- [ ] Advanced security features