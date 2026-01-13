import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get all matches for the current user
    const matches = await prisma.match.findMany({
      where: {
        OR: [
          { user1Id: session.user.id },
          { user2Id: session.user.id },
        ],
      },
      include: {
        user1: {
          select: {
            id: true,
            name: true,
            image: true,
            profile: {
              select: {
                age: true,
                location: true,
                bio: true,
                verified: true,
                isOnline: true,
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
              select: {
                age: true,
                location: true,
                bio: true,
                verified: true,
                isOnline: true,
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
        createdAt: 'desc',
      },
    });

    // Format matches for the frontend
    const formattedMatches = matches.map((match: any) => {
      const otherUser = match.user1.id === session.user.id 
        ? match.user2 
        : match.user1;
      
      // Get the main profile photo URL
      const mainPhoto = otherUser.profile?.photos?.[0]?.url;
      
      return {
        id: match.id,
        matchedAt: match.createdAt,
        user: {
          id: otherUser.id,
          name: otherUser.name,
          image: mainPhoto || otherUser.image,
          age: otherUser.profile?.age,
          location: otherUser.profile?.location,
          bio: otherUser.profile?.bio,
          verified: otherUser.profile?.verified,
          isOnline: otherUser.profile?.isOnline,
        },
      };
    });

    return NextResponse.json(formattedMatches);
  } catch (error) {
    console.error('Error fetching matches:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}