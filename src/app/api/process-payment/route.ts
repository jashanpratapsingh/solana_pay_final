import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import Database from '@/lib/database-serverless';
import ValidationService from '@/lib/validation';
import PrivyAuth from '@/lib/privy-auth';
import SolanaTransactionProcessor from '@/lib/solana-transactions';

const db = new Database();
const solanaProcessor = new SolanaTransactionProcessor(process.env.SOLANA_RPC_URL);
const privyAuth = new PrivyAuth(process.env.PRIVY_APP_ID, process.env.PRIVY_APP_SECRET);

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { paymentId, accessToken, signature } = body;
    
    if (!ValidationService.isValidUUID(paymentId)) {
      return NextResponse.json({ error: 'Invalid payment ID' }, { status: 400 });
    }

    // Verify Privy authentication
    const user = await privyAuth.verifyToken(accessToken);
    if (!user) {
      return NextResponse.json({ error: 'Invalid authentication' }, { status: 401 });
    }

    const embeddedWallet = await privyAuth.getEmbeddedWallet(user.id);
    const walletAddress = embeddedWallet.address;

    const paymentRequest = await db.getPaymentRequest(paymentId);
    if (!paymentRequest) {
      return NextResponse.json({ error: 'Payment request not found' }, { status: 404 });
    }
    
    if (paymentRequest.status === 'completed') {
      return NextResponse.json({ error: 'Payment already completed' }, { status: 400 });
    }

    // Verify transaction on Solana network
    let transactionValid = false;
    if (signature) {
      try {
        const txDetails = await solanaProcessor.getTransactionDetails(signature);
        transactionValid = txDetails.success;
      } catch (error) {
        console.error('Transaction verification failed:', error);
      }
    }

    // Update payment status
    await db.updatePaymentRequest(paymentId, {
      status: 'completed',
      wallet_address: walletAddress,
      signature: signature,
      completed_at: new Date().toISOString()
    });

    // Create or update wallet
    const existingWallet = await db.getWallet(walletAddress);
    const currentBalance = existingWallet ? existingWallet.balance : 0;
    const newBalance = currentBalance + paymentRequest.amount;
    
    await db.createOrUpdateWallet(walletAddress, user.id, newBalance);

    // Create transaction record
    const transactionId = uuidv4();
    await db.createTransaction({
      id: transactionId,
      fromWallet: null,
      toWallet: walletAddress,
      amount: paymentRequest.amount,
      type: 'payment',
      signature: signature,
      paymentRequestId: paymentId
    });

    return NextResponse.json({
      success: true,
      message: 'Payment processed successfully',
      transactionId,
      newBalance,
      transactionValid,
      walletAddress
    });
    
  } catch (error) {
    console.error('Error processing payment:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
