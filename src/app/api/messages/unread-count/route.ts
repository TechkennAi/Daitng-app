import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Count all unread messages where the current user is the receiver
    const unreadCount = await prisma.message.count({
      where: {
        read: false,
        senderId: { not: session.user.id },
        conversation: {
          OR: [
            { participant1: session.user.id },
            { participant2: session.user.id }
          ]
        }
      }
    });

    return NextResponse.json({ count: unreadCount });
  } catch (error) {
    console.error('Error fetching unread message count:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}