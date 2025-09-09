import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { PrismaClient } from '@prisma/client';
import { pusherServer } from '@/lib/pusher';

const prisma = new PrismaClient();

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { receiverId, content } = await request.json();

    if (!receiverId || !content) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Find or create conversation
    const participants = [session.user.id, receiverId].sort();
    let conversation = await prisma.conversation.findFirst({
      where: {
        OR: [
          {
            participant1: participants[0],
            participant2: participants[1],
          },
          {
            participant1: participants[1],
            participant2: participants[0],
          },
        ],
      },
    });

    if (!conversation) {
      conversation = await prisma.conversation.create({
        data: {
          participant1: participants[0],
          participant2: participants[1],
        },
      });
    }

    // Create the message
    const message = await prisma.message.create({
      data: {
        conversationId: conversation.id,
        senderId: session.user.id,
        content,
      },
      include: {
        sender: {
          select: {
            id: true,
            name: true,
            image: true,
            profile: {
              include: {
                photos: {
                  where: { isMain: true },
                  take: 1,
                  select: {
                    url: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    // Update conversation with last message
    await prisma.conversation.update({
      where: { id: conversation.id },
      data: {
        lastMessage: content,
        lastMessageAt: new Date(),
      },
    });

    // Trigger real-time event (with error handling)
    try {
      await pusherServer.trigger(
        `private-chat-${receiverId}`,
        'new-message',
        message
      );
    } catch (pusherError) {
      console.warn('Pusher notification failed, but message was saved:', pusherError);
      // Message is still saved and will be delivered via polling
    }

    return NextResponse.json(message);
  } catch (error) {
    console.error('Error sending message:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const otherUserId = searchParams.get('userId');

    if (!otherUserId) {
      return NextResponse.json({ error: 'Missing userId parameter' }, { status: 400 });
    }

    // Find conversation between the two users
    const participants = [session.user.id, otherUserId].sort();
    const conversation = await prisma.conversation.findFirst({
      where: {
        OR: [
          {
            participant1: participants[0],
            participant2: participants[1],
          },
          {
            participant1: participants[1],
            participant2: participants[0],
          },
        ],
      },
      include: {
        messages: {
          include: {
            sender: {
              select: {
                id: true,
                name: true,
                image: true,
                profile: {
                  include: {
                    photos: {
                      where: { isMain: true },
                      take: 1,
                      select: {
                        url: true,
                      },
                    },
                  },
                },
              },
            },
          },
          orderBy: {
            createdAt: 'asc',
          },
        },
      },
    });

    // Format messages to include profile photos
    const formattedMessages = conversation?.messages.map((message: any) => {
      const mainPhoto = message.sender.profile?.photos?.[0]?.url;
      return {
        ...message,
        sender: {
          id: message.sender.id,
          name: message.sender.name,
          image: mainPhoto || message.sender.image, // Use main profile photo or fallback
        },
      };
    }) || [];

    return NextResponse.json(formattedMessages);
  } catch (error) {
    console.error('Error fetching messages:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}