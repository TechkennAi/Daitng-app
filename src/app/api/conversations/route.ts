import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get all conversations for the current user
    const conversations = await prisma.conversation.findMany({
      where: {
        OR: [
          { participant1: session.user.id },
          { participant2: session.user.id },
        ],
      },
      include: {
        user1: {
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
        user2: {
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
        messages: {
          take: 1,
          orderBy: {
            createdAt: 'desc',
          },
          select: {
            content: true,
            createdAt: true,
            read: true,
          },
        },
      },
      orderBy: {
        lastMessageAt: 'desc',
      },
    });

    // Format conversations for the frontend
    const formattedConversations = await Promise.all(
      conversations.map(async (conversation: any) => {
        const otherUser = conversation.user1.id === session.user.id 
          ? conversation.user2 
          : conversation.user1;
        
        // Get the main profile photo URL
        const mainPhoto = otherUser.profile?.photos?.[0]?.url;
        
        // Calculate unread count for this conversation
         const unreadCount = await prisma.message.count({
           where: {
             conversationId: conversation.id,
             senderId: { not: session.user.id }, // Messages not sent by current user
             read: false, // Unread messages
           },
         });
        
        return {
          id: conversation.id,
          otherUser: {
            id: otherUser.id,
            name: otherUser.name,
            image: mainPhoto || otherUser.image, // Use main profile photo or fallback to user.image
          },
          lastMessage: conversation.lastMessage,
          lastMessageAt: conversation.lastMessageAt,
          unreadCount,
        };
      })
    );

    return NextResponse.json(formattedConversations);
  } catch (error) {
    console.error('Error fetching conversations:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}