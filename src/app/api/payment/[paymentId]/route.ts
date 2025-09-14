import { NextRequest, NextResponse } from 'next/server';
import Database from '@/lib/database-serverless';
import ValidationService from '@/lib/validation';

const db = new Database();

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ paymentId: string }> }
) {
  try {
    const { paymentId } = await params;
    
    if (!ValidationService.isValidUUID(paymentId)) {
      return NextResponse.json({ error: 'Invalid payment ID format' }, { status: 400 });
    }

    const paymentRequest = await db.getPaymentRequest(paymentId);
    
    if (!paymentRequest) {
      return NextResponse.json({ error: 'Payment request not found' }, { status: 404 });
    }
    
    if (new Date() > new Date(paymentRequest.expires_at)) {
      return NextResponse.json({ error: 'Payment request expired' }, { status: 410 });
    }
    
    return NextResponse.json({
      id: paymentRequest.id,
      amount: paymentRequest.amount,
      phoneNumber: paymentRequest.phone_number,
      status: paymentRequest.status,
      createdAt: paymentRequest.created_at,
      expiresAt: paymentRequest.expires_at
    });
  } catch (error) {
    console.error('Error fetching payment:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
