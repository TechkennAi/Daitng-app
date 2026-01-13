import jwt from 'jsonwebtoken';
import { NextRequest } from 'next/server';

const JWT_SECRET = process.env.JWT_SECRET || 'your-admin-secret-key';

export interface AdminUser {
  email: string;
  role: string;
  iat: number;
}

export function verifyAdminToken(request: NextRequest): AdminUser | null {
  try {
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return null;
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix
    const decoded = jwt.verify(token, JWT_SECRET) as AdminUser;
    
    if (decoded.role !== 'admin') {
      return null;
    }

    return decoded;
  } catch (error) {
    console.error('Admin token verification error:', error);
    return null;
  }
}

export function requireAdminAuth(request: NextRequest): AdminUser {
  const admin = verifyAdminToken(request);
  if (!admin) {
    throw new Error('Unauthorized: Admin access required');
  }
  return admin;
}