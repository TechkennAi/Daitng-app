import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/auth';

export async function GET(
  request: NextRequest,
  { params }: { params: { userId: string } }
) {
  try {
    const { userId } = params;
    const session = await auth();
    const currentUserId = session?.user?.id;

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      );
    }

    // Optimize with a single query using includes and parallel execution
    const [userProfile, relationshipData] = await Promise.all([
      // Main profile query with all related data
      prisma.user.findUnique({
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
              height: true,
              relationshipGoals: true,
              verified: true,
              isOnline: true,
              joinDate: true,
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
                  percentage: true,
                },
              },
              lifestyle: {
                select: {
                  id: true,
                  drinking: true,
                  smoking: true,
                  exercise: true,
                  diet: true,
                  pets: true,
                  socialHabits: true,
                  livingSituation: true,
                  workSchedule: true,
                  travelFrequency: true,
                },
              },
              militaryProfile: {
                select: {
                  id: true,
                  rank: true,
                  branch: true,
                  yearsOfService: true,
                  occupation: true,
                  education: true,
                  specialization: true,
                  deployments: true,
                  awards: true,
                  securityClearance: true,
                  currentBase: true,
                },
              },
            },
          },
        },
      }),
      // Parallel query for relationship data if authenticated
      currentUserId && currentUserId !== userId
        ? Promise.all([
            prisma.like.findUnique({
              where: {
                senderId_receiverId: {
                  senderId: currentUserId,
                  receiverId: userId,
                },
              },
            }),
            prisma.match.findUnique({
              where: {
                user1Id_user2Id: {
                  user1Id: currentUserId < userId ? currentUserId : userId,
                  user2Id: currentUserId < userId ? userId : currentUserId,
                },
              },
            }),
          ])
        : [null, null],
    ]);

    if (!userProfile) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Increment profile views if viewed by another user
    if (currentUserId && currentUserId !== userId) {
      // Fire and forget (don't await to avoid slowing down response)
      prisma.profile.update({
        where: { userId: userId },
        data: { profileViews: { increment: 1 } },
      }).catch(err => console.error('Error incrementing profile views:', err));
    }

    // Process relationship data
    const [sentLike, match] = relationshipData;
    const isLiked = !!sentLike;
    const isMatched = !!match;

    // Combine the data with limited information for public viewing
    const responseData = {
      ...userProfile,
      profile: userProfile.profile,
      isMatched,
      isLiked,
      canMessage: isMatched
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