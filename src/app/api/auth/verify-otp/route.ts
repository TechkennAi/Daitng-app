import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import crypto from 'crypto';

const prisma = new PrismaClient();

// Validation schema
const verifyOtpSchema = z.object({
  token: z.string().min(1, 'Token is required'),
  otp: z.string().length(6, 'OTP must be 6 digits')
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate input
    const validation = verifyOtpSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.issues[0].message },
        { status: 400 }
      );
    }
    
    const { token, otp } = validation.data;
    
    // Find the password reset token
    const resetToken = await prisma.passwordResetToken.findUnique({
      where: { token },
      include: { user: true }
    });
    
    if (!resetToken) {
      return NextResponse.json(
        { error: 'Invalid or expired reset token' },
        { status: 400 }
      );
    }
    
    // Check if token is expired
    if (resetToken.expires < new Date()) {
      // Clean up expired token
      await prisma.passwordResetToken.delete({
        where: { id: resetToken.id }
      });
      
      return NextResponse.json(
        { error: 'Reset code has expired. Please request a new one.' },
        { status: 400 }
      );
    }
    
    // Check if token is already used
    if (resetToken.used) {
      return NextResponse.json(
        { error: 'Reset code has already been used' },
        { status: 400 }
      );
    }
    
    // Verify OTP
    if (resetToken.otp !== otp) {
      return NextResponse.json(
        { error: 'Invalid verification code' },
        { status: 400 }
      );
    }
    
    // Mark token as used (but don't delete yet - needed for password reset)
    await prisma.passwordResetToken.update({
      where: { id: resetToken.id },
      data: { used: true }
    });
    
    // Generate a new temporary token for password reset
    const passwordResetToken = crypto.randomUUID();
    const passwordResetExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
    
    // Create a new token specifically for password reset
    await prisma.passwordResetToken.create({
      data: {
        email: resetToken.email,
        token: passwordResetToken,
        otp: 'VERIFIED', // Mark as verified
        expires: passwordResetExpires,
        used: false,
        userId: resetToken.userId
      }
    });
    
    return NextResponse.json({
      message: 'OTP verified successfully',
      resetToken: passwordResetToken, // Frontend needs this for password reset
      expiresIn: 10 * 60 // 10 minutes in seconds
    });
    
  } catch (error) {
    console.error('OTP verification error:', error);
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