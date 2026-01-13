import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { sendEmail, generateOTP, generateEmailVerificationEmail } from '@/lib/email';

const sendOtpSchema = z.object({
  email: z.string().email('Invalid email address'),
  name: z.string().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, name } = sendOtpSchema.parse(body);

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: 'User with this email already exists' },
        { status: 400 }
      );
    }

    // Delete any existing verification codes for this email
    await prisma.emailVerification.deleteMany({
      where: { email },
    });

    // Generate new OTP
    const otp = generateOTP();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Store OTP in database
    await prisma.emailVerification.create({
      data: {
        email,
        otp,
        expires: expiresAt,
      },
    });

    // Generate email content
    const { html, text } = generateEmailVerificationEmail(otp, email, name);

    // Send email and capture result for diagnostics
    const emailResult = await sendEmail({
      to: email,
      subject: 'Welcome to African Uniform Dating - Confirm Your Account',
      html,
      text,
    });

    if (!emailResult.success) {
      console.error('Email send failed:', emailResult);
      return NextResponse.json(
        {
          error: 'Failed to send verification email',
          details: emailResult.error || 'Unknown email error',
          attemptedProviders: emailResult.attemptedProviders,
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: 'Verification code sent successfully',
      success: true,
      provider: emailResult.provider,
      previewUrl: emailResult.previewUrl,
    });
  } catch (error) {
    console.error('Send OTP error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid input data', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to send verification code' },
      { status: 500 }
    );
  }
}