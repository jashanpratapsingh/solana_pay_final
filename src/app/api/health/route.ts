import { NextResponse } from 'next/server';
import Database from '@/lib/database-serverless';

const db = new Database();

export async function GET() {
  try {
    await db.get();
    
    return NextResponse.json({ 
      status: 'OK', 
      timestamp: new Date().toISOString(),
      database: 'connected',
      solana: process.env.SOLANA_RPC_URL || 'devnet',
      privy: process.env.PRIVY_APP_ID ? 'configured' : 'not_configured'
    });
  } catch (error) {
    return NextResponse.json({ 
      status: 'ERROR', 
      timestamp: new Date().toISOString(),
      database: 'disconnected',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
