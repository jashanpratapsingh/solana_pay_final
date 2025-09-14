import { Connection, PublicKey, Transaction, SystemProgram, LAMPORTS_PER_SOL } from '@solana/web3.js';
// Note: createTransferInstruction is imported but not used - removing to fix ESLint warning

class SolanaTransactionProcessor {
  constructor(rpcUrl) {
    this.connection = new Connection(rpcUrl || 'https://api.devnet.solana.com', 'confirmed');
    this.network = rpcUrl?.includes('mainnet') ? 'mainnet-beta' : 'devnet';
  }

  // Get transaction details by signature
  async getTransactionDetails(signature) {
    try {
      const transaction = await this.connection.getTransaction(signature, {
        commitment: 'confirmed',
        maxSupportedTransactionVersion: 0
      });

      if (!transaction) {
        return { success: false, error: 'Transaction not found' };
      }

      const { meta, transaction: tx } = transaction;
      
      if (meta?.err) {
        return { success: false, error: 'Transaction failed', details: meta.err };
      }

      return {
        success: true,
        signature,
        slot: transaction.slot,
        blockTime: transaction.blockTime,
        fee: meta?.fee || 0,
        preBalances: meta?.preBalances || [],
        postBalances: meta?.postBalances || [],
        instructions: tx.message.instructions
      };
    } catch (error) {
      console.error('Error fetching transaction details:', error);
      return { success: false, error: error.message };
    }
  }

  // Get account balance
  async getAccountBalance(publicKey) {
    try {
      const pubKey = new PublicKey(publicKey);
      const balance = await this.connection.getBalance(pubKey);
      return {
        success: true,
        balance: balance / LAMPORTS_PER_SOL,
        lamports: balance
      };
    } catch (error) {
      console.error('Error fetching account balance:', error);
      return { success: false, error: error.message };
    }
  }

  // Get account info
  async getAccountInfo(publicKey) {
    try {
      const pubKey = new PublicKey(publicKey);
      const accountInfo = await this.connection.getAccountInfo(pubKey);
      
      if (!accountInfo) {
        return { success: false, error: 'Account not found' };
      }

      return {
        success: true,
        accountInfo: {
          executable: accountInfo.executable,
          owner: accountInfo.owner.toString(),
          lamports: accountInfo.lamports,
          dataLength: accountInfo.data.length,
          rentEpoch: accountInfo.rentEpoch
        }
      };
    } catch (error) {
      console.error('Error fetching account info:', error);
      return { success: false, error: error.message };
    }
  }

  // Create a simple transfer transaction
  async createTransferTransaction(fromPublicKey, toPublicKey, amount) {
    try {
      const fromPubKey = new PublicKey(fromPublicKey);
      const toPubKey = new PublicKey(toPublicKey);
      const lamports = Math.floor(amount * LAMPORTS_PER_SOL);

      const transaction = new Transaction().add(
        SystemProgram.transfer({
          fromPubkey: fromPubKey,
          toPubkey: toPubKey,
          lamports: lamports
        })
      );

      // Get recent blockhash
      const { blockhash } = await this.connection.getLatestBlockhash();
      transaction.recentBlockhash = blockhash;
      transaction.feePayer = fromPubKey;

      return {
        success: true,
        transaction,
        estimatedFee: await this.connection.getFeeForMessage(transaction.compileMessage())
      };
    } catch (error) {
      console.error('Error creating transfer transaction:', error);
      return { success: false, error: error.message };
    }
  }

  // Send and confirm transaction
  async sendAndConfirmTransaction(transaction, signers, options = {}) {
    try {
      const signature = await this.connection.sendTransaction(transaction, signers, {
        skipPreflight: false,
        preflightCommitment: 'confirmed',
        ...options
      });

      const confirmation = await this.connection.confirmTransaction(signature, 'confirmed');
      
      if (confirmation.value.err) {
        return { success: false, error: 'Transaction failed', signature };
      }

      return {
        success: true,
        signature,
        confirmation
      };
    } catch (error) {
      console.error('Error sending transaction:', error);
      return { success: false, error: error.message };
    }
  }

  // Get recent blockhash
  async getRecentBlockhash() {
    try {
      const { blockhash, lastValidBlockHeight } = await this.connection.getLatestBlockhash();
      return {
        success: true,
        blockhash,
        lastValidBlockHeight
      };
    } catch (error) {
      console.error('Error getting recent blockhash:', error);
      return { success: false, error: error.message };
    }
  }

  // Get transaction history for an account
  async getTransactionHistory(publicKey, limit = 10) {
    try {
      const pubKey = new PublicKey(publicKey);
      const signatures = await this.connection.getSignaturesForAddress(pubKey, { limit });
      
      const transactions = await Promise.all(
        signatures.map(async (sig) => {
          const tx = await this.getTransactionDetails(sig.signature);
          return {
            signature: sig.signature,
            slot: sig.slot,
            blockTime: sig.blockTime,
            confirmationStatus: sig.confirmationStatus,
            err: sig.err,
            ...tx
          };
        })
      );

      return {
        success: true,
        transactions: transactions.filter(tx => tx.success)
      };
    } catch (error) {
      console.error('Error fetching transaction history:', error);
      return { success: false, error: error.message };
    }
  }

  // Estimate transaction fee
  async estimateTransactionFee(transaction) {
    try {
      const fee = await this.connection.getFeeForMessage(transaction.compileMessage());
      return {
        success: true,
        fee: fee || 5000, // Default fee if estimation fails
        lamports: fee || 5000
      };
    } catch (error) {
      console.error('Error estimating transaction fee:', error);
      return { success: false, error: error.message, fee: 5000 };
    }
  }

  // Check if address is valid
  async isValidAddress(address) {
    try {
      new PublicKey(address);
      return { success: true, valid: true };
    } catch {
      return { success: true, valid: false, error: 'Invalid address format' };
    }
  }

  // Get network info
  async getNetworkInfo() {
    try {
      const version = await this.connection.getVersion();
      const genesisHash = await this.connection.getGenesisHash();
      const slot = await this.connection.getSlot();
      
      return {
        success: true,
        network: this.network,
        version: version['solana-core'],
        genesisHash,
        currentSlot: slot
      };
    } catch (error) {
      console.error('Error fetching network info:', error);
      return { success: false, error: error.message };
    }
  }

  // Simulate transaction
  async simulateTransaction(transaction) {
    try {
      const simulation = await this.connection.simulateTransaction(transaction);
      
      return {
        success: true,
        simulation: {
          err: simulation.value.err,
          logs: simulation.value.logs,
          accounts: simulation.value.accounts,
          unitsConsumed: simulation.value.unitsConsumed
        }
      };
    } catch (error) {
      console.error('Error simulating transaction:', error);
      return { success: false, error: error.message };
    }
  }
}

export default SolanaTransactionProcessor;
