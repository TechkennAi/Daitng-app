import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    // Check if there's a conversation between the two users (which means they're matched)
    const conversation = await prisma.conversation.findFirst({
      where: {
        OR: [
          {
            participant1: session.user.id,
            participant2: userId,
          },
          {
            participant1: userId,
            participant2: session.user.id,
          },
        ],
      },
    });

    return NextResponse.json({ 
      isMatched: !!conversation,
      conversationId: conversation?.id || null 
    });

  } catch (error) {
    console.error('Error checking match status:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}