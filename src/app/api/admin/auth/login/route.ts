import { NextRequest, NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import { prisma } from '@/lib/prisma';

const JWT_SECRET = process.env.JWT_SECRET || 'your-admin-secret-key';

const DEFAULT_ADMIN_CREDENTIALS = {
  email: 'admin@africanuniformsingles.com',
  password: 'admin123',
};

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    const isProd = process.env.NODE_ENV === 'production';
    const envEmail = process.env.ADMIN_EMAIL;
    const envPassword = process.env.ADMIN_PASSWORD;

    if (isProd && (!envEmail || !envPassword)) {
      return NextResponse.json(
        { error: 'Admin login not configured' },
        { status: 500 }
      );
    }

    const validByEnv =
      typeof envEmail === 'string' &&
      typeof envPassword === 'string' &&
      email === envEmail &&
      password === envPassword;

    const validByDefault = !isProd && email === DEFAULT_ADMIN_CREDENTIALS.email && password === DEFAULT_ADMIN_CREDENTIALS.password;

    if (!validByEnv && !validByDefault) {
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      );
    }

    // Generate JWT token
    const token = jwt.sign(
      { 
        email: email,
        role: 'admin',
        iat: Math.floor(Date.now() / 1000)
      },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    return NextResponse.json({
      success: true,
      token,
      message: 'Login successful'
    });

  } catch (error) {
    console.error('Admin login error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
