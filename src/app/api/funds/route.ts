import { NextRequest, NextResponse } from 'next/server';
import Database from '@/lib/database-serverless';
import PrivyAuth from '@/lib/privy-auth';

const db = new Database();
const privyAuth = new PrivyAuth(process.env.PRIVY_APP_ID, process.env.PRIVY_APP_SECRET);

export async function GET(request: NextRequest) {
  try {
    const accessToken = request.headers.get('authorization')?.replace('Bearer ', '');
    
    if (!accessToken) {
      return NextResponse.json({ error: 'Access token required' }, { status: 401 });
    }

    const user = await privyAuth.verifyToken(accessToken);
    if (!user) {
      return NextResponse.json({ error: 'Invalid authentication' }, { status: 401 });
    }

    const embeddedWallet = await privyAuth.getEmbeddedWallet(user.id);
    const walletAddress = embeddedWallet.address;

    const wallet = await db.getWallet(walletAddress);
    const balance = wallet ? wallet.balance : 0;

    // Get recent transactions
    const transactions = await db.getTransactionsByWallet(walletAddress, 10);

    return NextResponse.json({
      walletAddress,
      balance,
      currency: 'USD',
      recentTransactions: transactions.map(tx => ({
        id: tx.id,
        type: tx.type,
        amount: tx.amount,
        fromWallet: tx.from_wallet,
        toWallet: tx.to_wallet,
        status: tx.status,
        createdAt: tx.created_at,
        signature: tx.signature
      }))
    });
  } catch (error) {
    console.error('Error fetching funds:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
