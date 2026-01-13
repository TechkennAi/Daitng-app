import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

// Cache for profile data (2 minutes)
const PROFILE_CACHE_DURATION = 2 * 60 * 1000;
const profileCache = new Map<string, { data: any; timestamp: number }>();

// Validation schema for profile updates
const profileUpdateSchema = z.object({
  bio: z.string().optional(),
  age: z.number().min(18).max(100).optional(),
  location: z.string().optional(),
  height: z.string().optional(),
  relationshipGoals: z.string().optional(),
});

// GET - Fetch user profile
export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // First, get or create the basic profile
    let profile = await prisma.profile.findUnique({
      where: { userId: session.user.id },
    });

    if (!profile) {
      profile = await prisma.profile.create({
        data: {
          userId: session.user.id,
        },
      });
    }

    // Check cache first
    const cacheKey = `profile_${session.user.id}`;
    const cached = profileCache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < PROFILE_CACHE_DURATION) {
      return NextResponse.json(cached.data);
    }

    // Optimized single query with selective includes
    const fullProfile = await prisma.profile.findUnique({
      where: { userId: session.user.id },
      include: {
        militaryProfile: {
          select: {
            branch: true,
            rank: true,
            yearsOfService: true,
            deployments: true,
            specialization: true
          }
        },
        photos: {
          select: {
            id: true,
            url: true,
            isMain: true,
            createdAt: true
          },
          orderBy: { isMain: 'desc' }
        },
        interests: {
          select: {
            id: true,
            name: true
          }
        },
        personalityTraits: {
          select: {
            id: true,
            trait: true,
            value: true
          }
        },
        lifestyle: true,
        preferences: true,
        user: {
          include: {
            _count: {
              select: {
                matches: true,
                matchedBy: true,
                conversations1: true,
                conversations2: true,
                sentLikes: true
              }
            }
          }
        }
      }
    });

    if (!fullProfile) {
      // Create profile if it doesn't exist
      const newProfile = await prisma.profile.create({
        data: {
          userId: session.user.id,
        },
        include: {
          militaryProfile: true,
          photos: true,
          interests: true,
          personalityTraits: true,
          lifestyle: true,
          preferences: true,
          user: {
            include: {
              _count: {
                select: {
                  matches: true,
                  matchedBy: true,
                  conversations1: true,
                  conversations2: true
                }
              }
            }
          }
        }
      });
      
      // Calculate match and connection statistics for new profile
      const matchCount = (newProfile?.user?._count?.matches || 0) + (newProfile?.user?._count?.matchedBy || 0);
      const connectionCount = (newProfile?.user?._count?.conversations1 || 0) + (newProfile?.user?._count?.conversations2 || 0);
      
      const newProfileWithStats = {
        ...newProfile,
        matches: matchCount,
        connections: connectionCount,
        likesSent: 0,
        messagesToday: 0
      };
      
      // Cache the new profile
      profileCache.set(cacheKey, {
        data: newProfileWithStats,
        timestamp: Date.now()
      });
      
      return NextResponse.json(newProfileWithStats);
    }

    // Calculate match and connection statistics
    const matchCount = (fullProfile?.user?._count?.matches || 0) + (fullProfile?.user?._count?.matchedBy || 0);
    const connectionCount = (fullProfile?.user?._count?.conversations1 || 0) + (fullProfile?.user?._count?.conversations2 || 0);
    const likesSentCount = fullProfile?.user?._count?.sentLikes || 0;

    // Get messages count for today
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    
    const messagesTodayCount = await prisma.message.count({
      where: {
        senderId: session.user.id,
        createdAt: {
          gte: startOfToday
        }
      }
    });
    
    // Add calculated stats to profile data
    const profileWithStats = {
      ...fullProfile,
      matches: matchCount,
      connections: connectionCount,
      likesSent: likesSentCount,
      messagesToday: messagesTodayCount
    };

    // Cache the profile data
    profileCache.set(cacheKey, {
      data: profileWithStats,
      timestamp: Date.now()
    });

    // Clean up old cache entries
    if (profileCache.size > 50) {
      const oldestKey = profileCache.keys().next().value;
      profileCache.delete(oldestKey);
    }

    return NextResponse.json(profileWithStats);
  } catch (error) {
    console.error('Error fetching profile:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  } 
}

// PUT - Update user profile
export async function PUT(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = profileUpdateSchema.parse(body);

    // Check if profile exists
    let profile = await prisma.profile.findUnique({
      where: { userId: session.user.id },
    });

    if (!profile) {
      // Create profile if it doesn't exist
      profile = await prisma.profile.create({
        data: {
          userId: session.user.id,
          ...validatedData,
        },
        include: {
          militaryProfile: true,
          photos: true,
          interests: true,
          personalityTraits: true,
          lifestyle: true,
          preferences: true,
        },
      });
    } else {
      // Update existing profile
      profile = await prisma.profile.update({
        where: { userId: session.user.id },
        data: validatedData,
        include: {
          militaryProfile: true,
          photos: true,
          interests: true,
          personalityTraits: true,
          lifestyle: true,
          preferences: true,
        },
      });
    }

    return NextResponse.json({
      message: 'Profile updated successfully',
      profile,
    });
  } catch (error) {
    console.error('Error updating profile:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid input data', details: error.format() },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// Handle OPTIONS for CORS
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, PUT, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}