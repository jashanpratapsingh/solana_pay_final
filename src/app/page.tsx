'use client';

import { useState } from 'react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import Link from 'next/link';

interface PaymentResult {
  success: boolean;
  paymentId: string;
  paymentLink: string;
  qrCode: string;
  smsStatus: string;
  expiresAt: string;
  message: string;
  amount?: number;
}

export default function HomePage() {
  const [amount, setAmount] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PaymentResult | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!amount || !phoneNumber) {
      alert('Please fill in all fields');
      return;
    }

    setLoading(true);
    
    try {
      const response = await fetch('/api/generate-payment-link', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: parseFloat(amount),
          phoneNumber: phoneNumber,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate payment link');
      }

      setResult(data);
    } catch (error) {
      console.error('Error generating payment link:', error);
      alert('Failed to generate payment link: ' + (error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      alert('Copied to clipboard!');
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 via-blue-600 to-indigo-700">
      {/* Navigation */}
      <nav className="bg-white/10 backdrop-blur-md border-b border-white/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-bold text-white">Solana Pay</h1>
            </div>
            <div className="flex items-center space-x-4">
              <WalletMultiButton className="!bg-white/20 hover:!bg-white/30 !text-white !border-white/30" />
              <Link 
                href="/dashboard" 
                className="text-white/80 hover:text-white transition-colors"
              >
                Dashboard
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
            Create Payment Links
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500">
              Instantly
            </span>
          </h1>
          <p className="text-xl text-white/80 max-w-2xl mx-auto">
            Generate secure payment links with embedded Solana wallets, OTP authentication, and seamless offramping to fiat currency.
          </p>
        </div>

        {/* Main Form */}
        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 mb-8 border border-white/20">
          <h2 className="text-2xl font-bold text-white mb-6">Create New Payment Request</h2>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-white/80 text-sm font-medium mb-2">
                  Amount (USD)
                </label>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/50"
                  placeholder="0.00"
                  step="0.01"
                  min="0.01"
                  max="10000"
                  required
                />
              </div>
              
              <div>
                <label className="block text-white/80 text-sm font-medium mb-2">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/50"
                  placeholder="+1 (555) 123-4567"
                  required
                />
              </div>
            </div>
            
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-white text-purple-600 font-semibold py-4 px-6 rounded-lg hover:bg-white/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Generating...' : 'Generate Payment Link'}
            </button>
          </form>
        </div>

        {/* Result Section */}
        {result && (
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 border border-white/20">
            <h3 className="text-xl font-bold text-white mb-6">Payment Link Generated</h3>
            
            <div className="space-y-6">
              {/* QR Code */}
              <div className="text-center">
                <div className="inline-block bg-white p-4 rounded-lg">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={result.qrCode} alt="QR Code" className="w-48 h-48" />
                </div>
              </div>
              
              {/* Payment Link */}
              <div>
                <label className="block text-white/80 text-sm font-medium mb-2">
                  Payment Link
                </label>
                <div className="flex">
                  <input
                    type="text"
                    value={result.paymentLink}
                    readOnly
                    className="flex-1 bg-white/10 border border-white/20 rounded-l-lg px-4 py-3 text-white font-mono text-sm"
                  />
                  <button
                    onClick={() => copyToClipboard(result.paymentLink)}
                    className="bg-white/20 hover:bg-white/30 text-white px-4 py-3 rounded-r-lg transition-colors"
                  >
                    Copy
                  </button>
                </div>
              </div>
              
              {/* Payment Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white/5 rounded-lg p-4">
                  <div className="text-white/60 text-sm">Amount</div>
                  <div className="text-white font-semibold">${result.amount || '0.00'}</div>
                </div>
                <div className="bg-white/5 rounded-lg p-4">
                  <div className="text-white/60 text-sm">Expires</div>
                  <div className="text-white font-semibold">24 hours</div>
                </div>
              </div>
              
              {/* SMS Status */}
              <div className="bg-white/5 rounded-lg p-4">
                <div className="flex items-center">
                  <div className={`w-4 h-4 rounded-full mr-3 ${
                    result.smsStatus === 'sent' ? 'bg-green-500' :
                    result.smsStatus === 'failed' ? 'bg-red-500' :
                    result.smsStatus === 'not_configured' ? 'bg-yellow-500' : 'bg-gray-500'
                  }`}></div>
                  <div>
                    <div className="text-white/60 text-sm">SMS Status</div>
                    <div className="text-white font-semibold capitalize">
                      {result.smsStatus === 'sent' ? 'SMS sent successfully' :
                       result.smsStatus === 'failed' ? 'SMS failed to send' :
                       result.smsStatus === 'not_configured' ? 'SMS not configured' :
                       'SMS status unknown'}
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Actions */}
              <div className="flex space-x-4">
                <button
                  onClick={() => setResult(null)}
                  className="flex-1 bg-white/20 hover:bg-white/30 text-white py-3 px-4 rounded-lg transition-colors"
                >
                  Create Another Payment
                </button>
                <Link
                  href="/dashboard"
                  className="flex-1 bg-white text-purple-600 font-semibold py-3 px-4 rounded-lg hover:bg-white/90 transition-colors text-center"
                >
                  View Dashboard
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Features Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 text-center border border-white/20">
            <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center mx-auto mb-4">
              <svg className="w-6 h-6 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path>
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">Secure Authentication</h3>
            <p className="text-white/60 text-sm">OTP-based authentication with embedded Solana wallets via Privy</p>
          </div>
          
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 text-center border border-white/20">
            <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center mx-auto mb-4">
              <svg className="w-6 h-6 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"></path>
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">Easy Offramping</h3>
            <p className="text-white/60 text-sm">Convert crypto to fiat currency with Coinbase integration</p>
          </div>
          
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 text-center border border-white/20">
            <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center mx-auto mb-4">
              <svg className="w-6 h-6 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">Lightning Fast</h3>
            <p className="text-white/60 text-sm">Solana blockchain ensures quick and low-cost transactions</p>
          </div>
        </div>
      </div>
    </div>
  );
}