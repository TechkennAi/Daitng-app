import jwt from 'jsonwebtoken';
import { NextRequest } from 'next/server';

const JWT_SECRET = process.env.JWT_SECRET || 'your-admin-secret-key';

export interface AdminTokenPayload {
  email: string;
  role: string;
  iat: number;
  exp: number;
}

export function verifyAdminToken(token: string): AdminTokenPayload | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as AdminTokenPayload;
    if (decoded.role !== 'admin') {
      return null;
    }
    return decoded;
  } catch (error) {
    return null;
  }
}

export function getAdminTokenFromRequest(request: NextRequest): string | null {
  const authHeader = request.headers.get('authorization');
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.substring(7);
  }
  return null;
}

export function requireAdminAuth(request: NextRequest): AdminTokenPayload | null {
  const token = getAdminTokenFromRequest(request);
  if (!token) {
    return null;
  }
  return verifyAdminToken(token);
}