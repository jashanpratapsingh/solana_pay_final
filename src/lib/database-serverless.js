// Serverless-optimized database using in-memory storage
// This replaces SQLite3 for Vercel deployment

// Global storage to persist data across serverless function calls
global.serverlessDbData = global.serverlessDbData || {
  paymentRequests: new Map(),
  wallets: new Map(),
  transactions: new Map(),
  offrampRequests: new Map(),
  users: new Map()
};

class ServerlessDatabase {
  constructor() {
    this.data = global.serverlessDbData;
    console.log('🗄️ ServerlessDatabase initialized with shared in-memory storage');
  }

  async initialize() {
    // No initialization needed for in-memory storage
    return Promise.resolve();
  }

  // Payment request methods
  async createPaymentRequest(data) {
    const id = data.id;
    const paymentRequest = {
      id,
      amount: data.amount,
      phone_number: data.phoneNumber,
      status: 'pending',
      wallet_address: null,
      signature: null,
      created_at: new Date().toISOString(),
      completed_at: null,
      expires_at: data.expiresAt
    };
    this.data.paymentRequests.set(id, paymentRequest);
    console.log(`✅ Created payment request: ${id}`, paymentRequest);
    console.log(`📊 Total payment requests: ${this.data.paymentRequests.size}`);
    return { id, changes: 1 };
  }

  async getPaymentRequest(id) {
    const paymentRequest = this.data.paymentRequests.get(id) || null;
    console.log(`🔍 Looking for payment request: ${id}`);
    console.log(`📊 Total payment requests: ${this.data.paymentRequests.size}`);
    console.log(`📋 Available IDs:`, Array.from(this.data.paymentRequests.keys()));
    console.log(`✅ Found:`, paymentRequest ? 'YES' : 'NO');
    return paymentRequest;
  }

  async updatePaymentRequest(id, updates) {
    const existing = this.data.paymentRequests.get(id);
    if (existing) {
      const updated = { ...existing, ...updates };
      this.data.paymentRequests.set(id, updated);
      return { id, changes: 1 };
    }
    return { id, changes: 0 };
  }

  // Wallet methods
  async createOrUpdateWallet(address, userId, balance) {
    this.data.wallets.set(address, {
      address,
      user_id: userId,
      balance,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    });
    return { id: address, changes: 1 };
  }

  async getWallet(address) {
    return this.data.wallets.get(address) || null;
  }

  async updateWalletBalance(address, balance) {
    const existing = this.data.wallets.get(address);
    if (existing) {
      const updated = { ...existing, balance, updated_at: new Date().toISOString() };
      this.data.wallets.set(address, updated);
      return { id: address, changes: 1 };
    }
    return { id: address, changes: 0 };
  }

  // Transaction methods
  async createTransaction(data) {
    const id = data.id;
    this.data.transactions.set(id, {
      id,
      from_wallet: data.fromWallet,
      to_wallet: data.toWallet,
      amount: data.amount,
      type: data.type,
      signature: data.signature,
      payment_request_id: data.paymentRequestId,
      status: 'completed',
      created_at: new Date().toISOString(),
      completed_at: new Date().toISOString()
    });
    return { id, changes: 1 };
  }

  async getTransactionsByWallet(walletAddress, limit = 50) {
    const transactions = Array.from(this.data.transactions.values())
      .filter(tx => tx.from_wallet === walletAddress || tx.to_wallet === walletAddress)
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      .slice(0, limit);
    return transactions;
  }

  // Offramp methods
  async createOfframpRequest(data) {
    const id = data.id;
    this.data.offrampRequests.set(id, {
      id,
      wallet_address: data.walletAddress,
      amount: data.amount,
      bank_account: data.bankAccount,
      estimated_arrival: data.estimatedArrival,
      coinbase_request_id: data.coinbaseRequestId,
      status: 'pending',
      created_at: new Date().toISOString(),
      completed_at: null
    });
    return { id, changes: 1 };
  }

  async getOfframpRequest(id) {
    return this.data.offrampRequests.get(id) || null;
  }

  // User methods
  async createUser(data) {
    const id = data.id;
    this.data.users.set(id, {
      id,
      privy_id: data.privyId,
      email: data.email,
      phone: data.phone,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    });
    return { id, changes: 1 };
  }

  async getUserByPrivyId(privyId) {
    for (const user of this.data.users.values()) {
      if (user.privy_id === privyId) {
        return user;
      }
    }
    return null;
  }

  // Generic query method for compatibility
  async get() {
    // Mock implementation for compatibility
    return { id: 1, result: 'mock' };
  }

  async close() {
    // No cleanup needed for in-memory storage
    return Promise.resolve();
  }
}

export default ServerlessDatabase;

