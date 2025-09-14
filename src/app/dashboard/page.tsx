'use client';

import { useState, useEffect } from 'react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import Link from 'next/link';

interface Transaction {
  id: string;
  type: string;
  amount: number;
  fromWallet: string | null;
  toWallet: string | null;
  status: string;
  createdAt: string;
  signature: string | null;
}

interface FundsData {
  walletAddress: string;
  balance: number;
  currency: string;
  recentTransactions: Transaction[];
}

export default function DashboardPage() {
  const [fundsData, setFundsData] = useState<FundsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [showOfframpModal, setShowOfframpModal] = useState(false);
  const [transferData, setTransferData] = useState({ recipient: '', amount: '' });
  const [offrampData, setOfframpData] = useState({ 
    amount: '', 
    accountNumber: '', 
    routingNumber: '', 
    accountHolderName: '' 
  });

  useEffect(() => {
    loadFundsData();
  }, []);

  const loadFundsData = async () => {
    try {
      // Mock data for development
      const mockData: FundsData = {
        walletAddress: 'So11111111111111111111111111111111111111112',
        balance: 1250.75,
        currency: 'USD',
        recentTransactions: [
          {
            id: 'tx_1',
            type: 'payment',
            amount: 100.00,
            fromWallet: null,
            toWallet: 'So11111111111111111111111111111111111111112',
            status: 'completed',
            createdAt: new Date(Date.now() - 86400000).toISOString(),
            signature: 'sig_123'
          },
          {
            id: 'tx_2',
            type: 'transfer',
            amount: 50.00,
            fromWallet: 'So11111111111111111111111111111111111111112',
            toWallet: 'So22222222222222222222222222222222222222222',
            status: 'completed',
            createdAt: new Date(Date.now() - 172800000).toISOString(),
            signature: 'sig_456'
          }
        ]
      };
      
      setFundsData(mockData);
    } catch (error) {
      console.error('Error loading funds data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTransfer = async () => {
    if (!transferData.recipient || !transferData.amount) {
      alert('Please fill in all fields');
      return;
    }

    try {
      // Mock transfer
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      if (fundsData) {
        setFundsData({
          ...fundsData,
          balance: fundsData.balance - parseFloat(transferData.amount)
        });
      }
      
      setShowTransferModal(false);
      setTransferData({ recipient: '', amount: '' });
      alert('Transfer completed successfully!');
    } catch (error) {
      console.error('Transfer error:', error);
      alert('Transfer failed. Please try again.');
    }
  };

  const handleOfframp = async () => {
    if (!offrampData.amount || !offrampData.accountNumber || !offrampData.routingNumber || !offrampData.accountHolderName) {
      alert('Please fill in all fields');
      return;
    }

    try {
      // Mock offramp
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      if (fundsData) {
        setFundsData({
          ...fundsData,
          balance: fundsData.balance - parseFloat(offrampData.amount)
        });
      }
      
      setShowOfframpModal(false);
      setOfframpData({ amount: '', accountNumber: '', routingNumber: '', accountHolderName: '' });
      alert('Cash out request submitted! Funds will arrive in 2-3 business days.');
    } catch (error) {
      console.error('Offramp error:', error);
      alert('Cash out failed. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-600 via-blue-600 to-indigo-700 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-white/30 border-t-white rounded-full mx-auto mb-4 animate-spin"></div>
          <p className="text-white">Loading dashboard...</p>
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
              <div className="text-white/80 text-sm">user@example.com</div>
              <WalletMultiButton className="!bg-white/20 hover:!bg-white/30 !text-white !border-white/30" />
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Balance Card */}
        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 mb-8 border border-white/20">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-white mb-2">Total Balance</h2>
              <div className="text-4xl font-bold text-white">${fundsData?.balance.toFixed(2) || '0.00'}</div>
              <div className="text-white/60 text-sm mt-1">
                {fundsData?.walletAddress ? 
                  `${fundsData.walletAddress.slice(0, 8)}...${fundsData.walletAddress.slice(-8)}` : 
                  'Loading wallet...'
                }
              </div>
            </div>
            <div className="text-right">
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"></path>
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Action Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Transfer Card */}
          <div 
            className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 cursor-pointer hover:bg-white/15 transition-colors"
            onClick={() => setShowTransferModal(true)}
          >
            <div className="flex items-center mb-4">
              <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center mr-4">
                <svg className="w-6 h-6 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"></path>
                </svg>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-white">Transfer</h3>
                <p className="text-white/60 text-sm">Send funds to another wallet</p>
              </div>
            </div>
          </div>

          {/* Offramp Card */}
          <div 
            className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 cursor-pointer hover:bg-white/15 transition-colors"
            onClick={() => setShowOfframpModal(true)}
          >
            <div className="flex items-center mb-4">
              <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center mr-4">
                <svg className="w-6 h-6 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"></path>
                </svg>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-white">Cash Out</h3>
                <p className="text-white/60 text-sm">Convert to fiat currency</p>
              </div>
            </div>
          </div>

          {/* History Card */}
          <div 
            className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 cursor-pointer hover:bg-white/15 transition-colors"
            onClick={loadFundsData}
          >
            <div className="flex items-center mb-4">
              <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center mr-4">
                <svg className="w-6 h-6 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                </svg>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-white">History</h3>
                <p className="text-white/60 text-sm">View transaction history</p>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
          <h3 className="text-xl font-bold text-white mb-6">Recent Transactions</h3>
          <div className="space-y-4">
            {fundsData?.recentTransactions.map((tx) => (
              <div key={tx.id} className="flex items-center justify-between p-4 bg-white/5 rounded-lg">
                <div className="flex items-center">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center mr-4 ${
                    tx.type === 'payment' ? 'bg-green-500/20' : 
                    tx.type === 'transfer' ? 'bg-blue-500/20' : 'bg-purple-500/20'
                  }`}>
                    <svg className={`w-5 h-5 ${
                      tx.type === 'payment' ? 'text-green-400' : 
                      tx.type === 'transfer' ? 'text-blue-400' : 'text-purple-400'
                    }`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      {tx.type === 'payment' ? 
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"></path> :
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"></path>
                      }
                    </svg>
                  </div>
                  <div>
                    <div className="text-white font-medium capitalize">{tx.type}</div>
                    <div className="text-white/60 text-sm">{new Date(tx.createdAt).toLocaleDateString()}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className={`text-white font-semibold ${
                    tx.toWallet === fundsData.walletAddress ? 'text-green-400' : 'text-red-400'
                  }`}>
                    {tx.toWallet === fundsData.walletAddress ? '+' : '-'}${tx.amount.toFixed(2)}
                  </div>
                  <div className="text-white/60 text-sm capitalize">{tx.status}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Transfer Modal */}
      {showTransferModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 max-w-md w-full border border-white/20">
            <h3 className="text-xl font-bold text-white mb-6">Transfer Funds</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-white/80 text-sm font-medium mb-2">Recipient Wallet Address</label>
                <input
                  type="text"
                  value={transferData.recipient}
                  onChange={(e) => setTransferData({ ...transferData, recipient: e.target.value })}
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/50"
                  placeholder="Enter wallet address"
                />
              </div>
              
              <div>
                <label className="block text-white/80 text-sm font-medium mb-2">Amount (USD)</label>
                <input
                  type="number"
                  value={transferData.amount}
                  onChange={(e) => setTransferData({ ...transferData, amount: e.target.value })}
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/50"
                  placeholder="0.00"
                  step="0.01"
                  min="0.01"
                />
              </div>
            </div>
            
            <div className="flex space-x-4 mt-6">
              <button
                onClick={() => setShowTransferModal(false)}
                className="flex-1 bg-white/20 hover:bg-white/30 text-white py-3 px-4 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleTransfer}
                className="flex-1 bg-blue-500 hover:bg-blue-600 text-white py-3 px-4 rounded-lg transition-colors"
              >
                Transfer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Offramp Modal */}
      {showOfframpModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 max-w-md w-full border border-white/20">
            <h3 className="text-xl font-bold text-white mb-6">Cash Out to Bank</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-white/80 text-sm font-medium mb-2">Amount (USD)</label>
                <input
                  type="number"
                  value={offrampData.amount}
                  onChange={(e) => setOfframpData({ ...offrampData, amount: e.target.value })}
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/50"
                  placeholder="0.00"
                  step="0.01"
                  min="0.01"
                />
              </div>
              
              <div>
                <label className="block text-white/80 text-sm font-medium mb-2">Account Number</label>
                <input
                  type="text"
                  value={offrampData.accountNumber}
                  onChange={(e) => setOfframpData({ ...offrampData, accountNumber: e.target.value })}
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/50"
                  placeholder="Enter account number"
                />
              </div>
              
              <div>
                <label className="block text-white/80 text-sm font-medium mb-2">Routing Number</label>
                <input
                  type="text"
                  value={offrampData.routingNumber}
                  onChange={(e) => setOfframpData({ ...offrampData, routingNumber: e.target.value })}
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/50"
                  placeholder="Enter routing number"
                />
              </div>
              
              <div>
                <label className="block text-white/80 text-sm font-medium mb-2">Account Holder Name</label>
                <input
                  type="text"
                  value={offrampData.accountHolderName}
                  onChange={(e) => setOfframpData({ ...offrampData, accountHolderName: e.target.value })}
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/50"
                  placeholder="Enter full name"
                />
              </div>
            </div>
            
            <div className="flex space-x-4 mt-6">
              <button
                onClick={() => setShowOfframpModal(false)}
                className="flex-1 bg-white/20 hover:bg-white/30 text-white py-3 px-4 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleOfframp}
                className="flex-1 bg-green-500 hover:bg-green-600 text-white py-3 px-4 rounded-lg transition-colors"
              >
                Cash Out
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
