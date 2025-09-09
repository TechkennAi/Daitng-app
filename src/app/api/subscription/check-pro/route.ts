import { NextRequest, NextResponse } from 'next/server';
import { checkProAccess } from '@/lib/subscription';

export async function GET(request: NextRequest) {
  try {
    const hasProAccess = await checkProAccess();
    
    return NextResponse.json({ 
      hasProAccess,
      message: hasProAccess ? 'User has pro access' : 'User does not have pro access'
    });
  } catch (error) {
    console.error('Error checking pro access:', error);
    return NextResponse.json(
      { error: 'Failed to check pro access', hasProAccess: false },
      { status: 500 }
    );
  }
}