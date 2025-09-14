import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import QRCode from 'qrcode';
import twilio from 'twilio';
import Database from '@/lib/database-serverless';
import ValidationService from '@/lib/validation';

// Initialize services
const db = new Database();

// Twilio client (conditional initialization)
let twilioClient: any = null; // eslint-disable-line @typescript-eslint/no-explicit-any
if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && 
    process.env.TWILIO_ACCOUNT_SID !== 'your_twilio_account_sid') {
  twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { error, value } = ValidationService.validatePaymentRequest(body);
    
    if (error) {
      return NextResponse.json({ error: error.details[0].message }, { status: 400 });
    }

    const { amount, phoneNumber } = value;
    const paymentId = uuidv4();
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
    
    // Store in database
    await db.createPaymentRequest({
      id: paymentId,
      amount,
      phoneNumber: ValidationService.sanitizePhoneNumber(phoneNumber),
      expiresAt: expiresAt.toISOString()
    });

    // Get the base URL from the request or environment variable
    const baseUrl = process.env.BASE_URL || 
                   `${request.nextUrl.protocol}//${request.nextUrl.host}` ||
                   'https://solana-nextjs-renderrealty.vercel.app';
    const paymentLink = `${baseUrl}/pay/${paymentId}`;
    
    // Generate QR code
    const qrCodeDataURL = await QRCode.toDataURL(paymentLink, {
      errorCorrectionLevel: 'M',
      margin: 1,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      }
    });

    // Send SMS if Twilio is configured
    let smsStatus = 'not_configured';
    if (twilioClient) {
      try {
        await twilioClient.messages.create({
          body: `Payment request for $${amount}. Complete here: ${paymentLink}`,
          from: process.env.TWILIO_PHONE_NUMBER,
          to: phoneNumber
        });
        smsStatus = 'sent';
      } catch (smsError) {
        console.error('SMS sending failed:', smsError);
        smsStatus = 'failed';
      }
    }

    return NextResponse.json({
      success: true,
      paymentId,
      paymentLink,
      qrCode: qrCodeDataURL,
      smsStatus,
      expiresAt: expiresAt.toISOString(),
      message: 'Payment link generated successfully'
    });

  } catch (error) {
    console.error('Error generating payment link:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
