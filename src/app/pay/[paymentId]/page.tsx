'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import Link from 'next/link';

interface PaymentData {
  id: string;
  amount: number;
  phoneNumber: string;
  status: string;
  createdAt: string;
  expiresAt: string;
}

export default function PaymentPage() {
  const params = useParams();
  const paymentId = params.paymentId as string;
  
  const [paymentData, setPaymentData] = useState<PaymentData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [user, setUser] = useState<{ id: string; email: string; phone: { number: string } } | null>(null);
  const [embeddedWallet, setEmbeddedWallet] = useState<{ address: string; publicKey: string } | null>(null);
  const [processing, setProcessing] = useState(false);
  const [success, setSuccess] = useState(false);
  const [transactionId, setTransactionId] = useState<string | null>(null);

  useEffect(() => {
    loadPaymentData();
  }, [paymentId]); // eslint-disable-line react-hooks/exhaustive-deps

  const loadPaymentData = async () => {
    try {
      const response = await fetch(`/api/payment/${paymentId}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to load payment data');
      }

      setPaymentData(data);
    } catch (error) {
      console.error('Error loading payment data:', error);
      setError((error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const connectWallet = async () => {
    try {
      // Mock Privy authentication for development
      console.log('🔧 Mock Privy login initiated');
      
      // Simulate OTP authentication flow
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const mockUser = {
        id: 'user_' + Date.now(),
        email: 'user@example.com',
        phone: { number: '+1234567890' }
      };
      
      const mockWallet = {
        address: 'So11111111111111111111111111111111111111112',
        publicKey: 'So11111111111111111111111111111111111111112'
      };
      
      setUser(mockUser);
      setEmbeddedWallet(mockWallet);
      console.log('✅ Mock authentication successful');
    } catch (error) {
      console.error('Error connecting wallet:', error);
      setError('Failed to connect wallet');
    }
  };

  const processPayment = async () => {
    if (!user || !embeddedWallet) return;
    
    setProcessing(true);
    
    try {
      const mockSignature = 'mock_signature_' + Date.now();
      
      const response = await fetch('/api/process-payment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          paymentId,
          accessToken: 'mock_jwt_token_' + Date.now(),
          signature: mockSignature
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Payment processing failed');
      }

      setTransactionId(result.transactionId);
      setSuccess(true);
    } catch (error) {
      console.error('Error processing payment:', error);
      setError((error as Error).message);
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-600 via-blue-600 to-indigo-700 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-white/30 border-t-white rounded-full mx-auto mb-4 animate-spin"></div>
          <p className="text-white">Loading payment details...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-600 via-blue-600 to-indigo-700 flex items-center justify-center">
        <div className="max-w-md w-full mx-4">
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 border border-white/20">
            <div className="text-center">
              <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                </svg>
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Payment Error</h3>
              <p className="text-white/80 mb-4">{error}</p>
              <button
                onClick={() => window.location.reload()}
                className="w-full bg-white text-purple-600 font-semibold py-3 px-4 rounded-lg hover:bg-white/90 transition-colors"
              >
                Try Again
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 via-blue-600 to-indigo-700">
      {/* Navigation */}
      <nav className="bg-white/10 backdrop-blur-md border-b border-white/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Link href="/" className="text-xl font-bold text-white">Solana Pay</Link>
            </div>
            <div className="flex items-center space-x-4">
              <WalletMultiButton className="!bg-white/20 hover:!bg-white/30 !text-white !border-white/30" />
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-md w-full mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white rounded-full mb-4">
            <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"></path>
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Solana Pay</h1>
          <p className="text-white/80">Complete your payment securely</p>
        </div>

        {/* Payment Card */}
        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 border border-white/20">
          {!success ? (
            <>
              <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-white/80">Amount</span>
                  <span className="text-2xl font-bold text-white">${paymentData?.amount || '0.00'}</span>
                </div>
                <div className="text-sm text-white/60">
                  Payment request from {paymentData?.phoneNumber}
                </div>
              </div>

              {!user ? (
                <div className="mb-6">
                  <div className="text-center mb-4">
                    <h3 className="text-lg font-semibold text-white mb-2">Connect Your Wallet</h3>
                    <p className="text-white/70 text-sm">Sign in with your phone number to continue</p>
                  </div>
                  
                  <button
                    onClick={connectWallet}
                    className="w-full bg-white text-purple-600 font-semibold py-3 px-4 rounded-lg hover:bg-white/90 transition-colors"
                  >
                    Connect with Privy
                  </button>
                </div>
              ) : (
                <div className="mb-6">
                  <div className="mb-4">
                    <label className="block text-white/80 text-sm font-medium mb-2">Wallet Address</label>
                    <div className="bg-white/10 rounded-lg p-3 text-white font-mono text-sm">
                      {embeddedWallet?.address || 'Connecting...'}
                    </div>
                  </div>

                  <button
                    onClick={processPayment}
                    disabled={processing}
                    className="w-full bg-green-500 hover:bg-green-600 text-white font-semibold py-3 px-4 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {processing ? 'Processing...' : 'Process Payment'}
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="text-center">
              <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                </svg>
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Payment Successful!</h3>
              <p className="text-white/80 mb-4">Your payment has been processed successfully.</p>
              {transactionId && (
                <div className="bg-white/10 rounded-lg p-4 mb-4">
                  <div className="text-sm text-white/60 mb-1">Transaction ID</div>
                  <div className="text-white font-mono text-sm">{transactionId}</div>
                </div>
              )}
              <Link
                href="/dashboard"
                className="w-full bg-white text-purple-600 font-semibold py-3 px-4 rounded-lg hover:bg-white/90 transition-colors inline-block"
              >
                View Dashboard
              </Link>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="text-center mt-8">
          <p className="text-white/60 text-sm">Powered by Solana & Privy</p>
        </div>
      </div>
    </div>
  );
}
