import sqlite3 from 'sqlite3';
import path from 'path';
const { verbose } = sqlite3;

class Database {
  constructor() {
    this.db = null;
    this.dbPath = process.env.DATABASE_URL || path.join(__dirname, '..', 'solana_pay.db');
  }

  async initialize() {
    return new Promise((resolve, reject) => {
      this.db = new verbose().Database(this.dbPath, (err) => {
        if (err) {
          console.error('Error opening database:', err);
          reject(err);
        } else {
          console.log('Connected to SQLite database');
          this.createTables().then(resolve).catch(reject);
        }
      });
    });
  }

  async createTables() {
    const tables = [
      // Payment requests table
      `CREATE TABLE IF NOT EXISTS payment_requests (
        id TEXT PRIMARY KEY,
        amount REAL NOT NULL,
        phone_number TEXT NOT NULL,
        status TEXT DEFAULT 'pending',
        wallet_address TEXT,
        signature TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        completed_at DATETIME,
        expires_at DATETIME NOT NULL
      )`,
      
      // Wallets table
      `CREATE TABLE IF NOT EXISTS wallets (
        address TEXT PRIMARY KEY,
        user_id TEXT,
        balance REAL DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`,
      
      // Transactions table
      `CREATE TABLE IF NOT EXISTS transactions (
        id TEXT PRIMARY KEY,
        from_wallet TEXT,
        to_wallet TEXT,
        amount REAL NOT NULL,
        type TEXT NOT NULL,
        signature TEXT,
        payment_request_id TEXT,
        status TEXT DEFAULT 'completed',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        completed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (payment_request_id) REFERENCES payment_requests (id)
      )`,
      
      // Offramp requests table
      `CREATE TABLE IF NOT EXISTS offramp_requests (
        id TEXT PRIMARY KEY,
        wallet_address TEXT NOT NULL,
        amount REAL NOT NULL,
        bank_account TEXT NOT NULL,
        estimated_arrival TEXT,
        coinbase_request_id TEXT,
        status TEXT DEFAULT 'pending',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        completed_at DATETIME,
        FOREIGN KEY (wallet_address) REFERENCES wallets (address)
      )`,
      
      // Users table for Privy integration
      `CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        privy_id TEXT UNIQUE,
        email TEXT,
        phone TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`
    ];

    for (const table of tables) {
      await this.run(table);
    }
  }

  run(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.db.run(sql, params, function(err) {
        if (err) {
          reject(err);
        } else {
          resolve({ id: this.lastID, changes: this.changes });
        }
      });
    });
  }

  get(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.db.get(sql, params, (err, row) => {
        if (err) {
          reject(err);
        } else {
          resolve(row);
        }
      });
    });
  }

  all(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.db.all(sql, params, (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      });
    });
  }

  // Payment request methods
  async createPaymentRequest(data) {
    const sql = `
      INSERT INTO payment_requests (id, amount, phone_number, expires_at)
      VALUES (?, ?, ?, ?)
    `;
    return this.run(sql, [data.id, data.amount, data.phoneNumber, data.expiresAt]);
  }

  async getPaymentRequest(id) {
    const sql = 'SELECT * FROM payment_requests WHERE id = ?';
    return this.get(sql, [id]);
  }

  async updatePaymentRequest(id, updates) {
    const fields = Object.keys(updates);
    const values = Object.values(updates);
    const setClause = fields.map(field => `${field} = ?`).join(', ');
    
    const sql = `UPDATE payment_requests SET ${setClause} WHERE id = ?`;
    return this.run(sql, [...values, id]);
  }

  // Wallet methods
  async createOrUpdateWallet(address, userId, balance) {
    const existing = await this.getWallet(address);
    
    if (existing) {
      const sql = 'UPDATE wallets SET balance = ?, updated_at = CURRENT_TIMESTAMP WHERE address = ?';
      return this.run(sql, [balance, address]);
    } else {
      const sql = 'INSERT INTO wallets (address, user_id, balance) VALUES (?, ?, ?)';
      return this.run(sql, [address, userId, balance]);
    }
  }

  async getWallet(address) {
    const sql = 'SELECT * FROM wallets WHERE address = ?';
    return this.get(sql, [address]);
  }

  async updateWalletBalance(address, balance) {
    const sql = 'UPDATE wallets SET balance = ?, updated_at = CURRENT_TIMESTAMP WHERE address = ?';
    return this.run(sql, [balance, address]);
  }

  // Transaction methods
  async createTransaction(data) {
    const sql = `
      INSERT INTO transactions (id, from_wallet, to_wallet, amount, type, signature, payment_request_id)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;
    return this.run(sql, [
      data.id,
      data.fromWallet,
      data.toWallet,
      data.amount,
      data.type,
      data.signature,
      data.paymentRequestId
    ]);
  }

  async getTransactionsByWallet(walletAddress, limit = 50) {
    const sql = `
      SELECT * FROM transactions 
      WHERE from_wallet = ? OR to_wallet = ?
      ORDER BY created_at DESC
      LIMIT ?
    `;
    return this.all(sql, [walletAddress, walletAddress, limit]);
  }

  // Offramp methods
  async createOfframpRequest(data) {
    const sql = `
      INSERT INTO offramp_requests (id, wallet_address, amount, bank_account, estimated_arrival, coinbase_request_id)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    return this.run(sql, [
      data.id,
      data.walletAddress,
      data.amount,
      data.bankAccount,
      data.estimatedArrival,
      data.coinbaseRequestId
    ]);
  }

  async getOfframpRequest(id) {
    const sql = 'SELECT * FROM offramp_requests WHERE id = ?';
    return this.get(sql, [id]);
  }

  // User methods
  async createUser(data) {
    const sql = `
      INSERT INTO users (id, privy_id, email, phone)
      VALUES (?, ?, ?, ?)
    `;
    return this.run(sql, [data.id, data.privyId, data.email, data.phone]);
  }

  async getUserByPrivyId(privyId) {
    const sql = 'SELECT * FROM users WHERE privy_id = ?';
    return this.get(sql, [privyId]);
  }

  async close() {
    return new Promise((resolve) => {
      if (this.db) {
        this.db.close((err) => {
          if (err) {
            console.error('Error closing database:', err);
          } else {
            console.log('Database connection closed');
          }
          resolve();
        });
      } else {
        resolve();
      }
    });
  }
}

export default Database;
