import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(
  request: NextRequest,
  { params }: { params: { userId: string } }
) {
  try {
    const { userId } = params;

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      );
    }

    // Fetch public user profile data (no authentication required)
    const userProfile = await prisma.user.findUnique({
      where: {
        id: userId,
      },
      select: {
        id: true,
        name: true,
        profile: {
          select: {
            id: true,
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
    if (userProfile.profile) {
      militaryProfile = await prisma.militaryProfile.findUnique({
        where: {
          profileId: userProfile.profile.id,
        },
        select: {
          id: true,
          rank: true,
          branch: true,
          yearsOfService: true,
          // Exclude sensitive military information for public view
          // deployments: true,
          // specializations: true,
        },
      });
    }

    // Combine the data with limited information for public viewing
    const responseData = {
      ...userProfile,
      profile: userProfile.profile ? {
        ...userProfile.profile,
        militaryProfile,
        // Remove email and other sensitive data for public view
      } : null,
    };

    // Remove email from response for public viewing
    delete (responseData as any).email;

    return NextResponse.json(responseData);
  } catch (error) {
    console.error('Error fetching public user profile:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}