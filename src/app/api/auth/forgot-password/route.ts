import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { sendEmail, generateOTP, generatePasswordResetEmail } from '@/lib/email';
import { z } from 'zod';
import crypto from 'crypto';

const prisma = new PrismaClient();

// Validation schema
const forgotPasswordSchema = z.object({
  email: z.string().email('Please enter a valid email address')
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate input
    const validation = forgotPasswordSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Invalid email address' },
        { status: 400 }
      );
    }
    
    const { email } = validation.data;
    
    // Check if user exists
    const user = await prisma.user.findUnique({
      where: { email }
    });
    
    if (!user) {
      // For security, don't reveal if email exists or not
      return NextResponse.json(
        { message: 'If an account with this email exists, you will receive a password reset code.' },
        { status: 200 }
      );
    }
    
    // Check if user has a password (not OAuth-only account)
    if (!user.password) {
      return NextResponse.json(
        { error: 'This account uses social login. Please sign in with your social account.' },
        { status: 400 }
      );
    }
    
    // Generate OTP and token
    const otp = generateOTP();
    const token = crypto.randomUUID();
    const expires = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes from now
    
    // Clean up any existing unused tokens for this email
    await prisma.passwordResetToken.deleteMany({
      where: {
        email,
        used: false,
        expires: {
          lt: new Date()
        }
      }
    });
    
    // Create new password reset token
    await prisma.passwordResetToken.create({
      data: {
        email,
        token,
        otp,
        expires,
        userId: user.id
      }
    });
    
    // Generate email content
    const emailContent = generatePasswordResetEmail(otp, email);
    
    // Send email
    const emailResult = await sendEmail({
      to: email,
      subject: 'Password Reset Code - African Uniform Dating',
      html: emailContent.html,
      text: emailContent.text
    });
    
    if (!emailResult.success) {
      console.error('Failed to send email:', emailResult.error);
      return NextResponse.json(
        { error: 'Failed to send reset email. Please try again later.' },
        { status: 500 }
      );
    }
    
    // Return success response with token (needed for OTP verification)
    return NextResponse.json({
      message: 'Password reset code sent to your email',
      token, // Frontend needs this to verify OTP
      expiresIn: 15 * 60 // 15 minutes in seconds
    });
    
  } catch (error) {
    console.error('Forgot password error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// Handle OPTIONS for CORS
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}