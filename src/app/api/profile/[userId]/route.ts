import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(
  request: NextRequest,
  { params }: { params: { userId: string } }
) {
  try {
    // Check if user is authenticated
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { userId } = params;

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      );
    }

    // Fetch user profile with all related data
    const userProfile = await prisma.user.findUnique({
      where: {
        id: userId,
      },
      select: {
        id: true,
        name: true,
        email: true,
        profile: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            age: true,
            location: true,
            bio: true,
            verified: true,
            isOnline: true,
            photos: {
              select: {
                id: true,
                url: true,
                isMain: true,
              },
              orderBy: {
                isMain: 'desc',
              },
            },
            interests: {
              select: {
                id: true,
                name: true,
                category: true,
              },
            },
            personalityTraits: {
              select: {
                id: true,
                trait: true,
                value: true,
              },
            },
          },
        },
      },
    });

    if (!userProfile) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Fetch military profile separately if it exists
    let militaryProfile = null;
    if ('profile' in userProfile && userProfile.profile) {
      militaryProfile = await prisma.militaryProfile.findUnique({
        where: {
          profileId: userProfile.profile?.id,
        },
        select: {
          id: true,
          rank: true,
          branch: true,
          yearsOfService: true,
          deployments: true,
          specializations: true,
        },
      });
    }

    // Combine the data
    const responseData = {
      ...userProfile,
      profile: (userProfile as any).profile ? {
...(userProfile as any).profile,
        militaryProfile,
      } : null,
    };

    return NextResponse.json(responseData);
  } catch (error) {
    console.error('Error fetching user profile:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}