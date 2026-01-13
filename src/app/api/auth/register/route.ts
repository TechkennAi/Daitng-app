import { NextRequest, NextResponse } from 'next/server';
import { hash } from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { registerSchema } from '@/lib/schemas/RegisterSchema';
import { z } from 'zod';

const registerWithOtpSchema = registerSchema.extend({
  otp: z.string().length(6, 'OTP must be 6 digits'),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password, name, otp } = registerWithOtpSchema.parse(body);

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

    // Verify OTP
    const verification = await prisma.emailVerification.findFirst({
      where: {
        email,
        otp,
        verified: true,
      },
    });

    if (!verification) {
      return NextResponse.json(
        { error: 'Invalid or unverified email. Please verify your email first.' },
        { status: 400 }
      );
    }

    // Check if verification is still valid (within 1 hour of verification)
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    if (verification.createdAt < oneHourAgo) {
      return NextResponse.json(
        { error: 'Email verification has expired. Please verify your email again.' },
        { status: 400 }
      );
    }

    // Hash password
    const hashedPassword = await hash(password, 12);

    // Create user with verified email
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        emailVerified: new Date(), // Mark email as verified
      },
    });

    // Clean up verification record
    await prisma.emailVerification.delete({
      where: { id: verification.id },
    });

    return NextResponse.json({
      message: 'User created successfully',
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        emailVerified: user.emailVerified,
      },
    });
  } catch (error) {
    console.error('Registration error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid input data', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Something went wrong' },
      { status: 500 }
    );
  }
}