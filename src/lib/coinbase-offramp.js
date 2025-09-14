import { Coinbase } from '@coinbase/coinbase-sdk';

class CoinbaseOfframp {
  constructor(apiKey, apiSecret) {
    this.apiKey = apiKey;
    this.apiSecret = apiSecret;
    this.coinbase = new Coinbase({
      apiKey,
      apiSecret,
      sandbox: process.env.NODE_ENV !== 'production'
    });
  }

  // Create offramp request
  async createOfframpRequest(data) {
    try {
      const { amount, bankAccount, walletAddress } = data;
      
      const offrampRequest = await this.coinbase.offramp.createRequest({
        amount: {
          amount: amount.toString(),
          currency: 'USD'
        },
        destination: {
          type: 'bank_account',
          bankAccount: {
            accountNumber: bankAccount.accountNumber,
            routingNumber: bankAccount.routingNumber,
            accountType: bankAccount.accountType,
            accountHolderName: bankAccount.accountHolderName
          }
        },
        source: {
          type: 'wallet',
          walletAddress: walletAddress
        }
      });

      return {
        success: true,
        requestId: offrampRequest.id,
        estimatedArrival: offrampRequest.estimatedArrival || '2-3 business days',
        status: offrampRequest.status
      };
    } catch (error) {
      console.error('Error creating offramp request:', error);
      return {
        success: false,
        error: error.message,
        estimatedArrival: '2-3 business days'
      };
    }
  }

  // Get offramp status
  async getOfframpStatus(requestId) {
    try {
      const status = await this.coinbase.offramp.getRequestStatus(requestId);
      return {
        success: true,
        status: status.status,
        estimatedArrival: status.estimatedArrival
      };
    } catch (error) {
      console.error('Error getting offramp status:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }
}

export default CoinbaseOfframp;
