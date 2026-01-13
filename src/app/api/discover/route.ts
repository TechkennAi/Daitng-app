import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';

// Cache for discover results (5 minutes)
const CACHE_DURATION = 5 * 60 * 1000;
const cache = new Map<string, { data: any; timestamp: number }>();

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const currentUserId = session.user.id;
    const { searchParams } = new URL(request.url);
    
    // Get basic pagination parameters only
    const limit = parseInt(searchParams.get('limit') || '10');
    const offset = parseInt(searchParams.get('offset') || '0');

    // Show ALL users except current user - no matching restrictions, no profile requirements
    const whereClause: any = {
      id: {
        not: currentUserId // Only exclude current user
      }
    };

    // Create simple cache key
    const cacheKey = `discover_${currentUserId}_${limit}_${offset}`;
    
    // Check cache first
    const cached = cache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      return NextResponse.json(cached.data);
    }

    // Get total count for pagination (separate optimized query)
    const totalCount = await prisma.user.count({
      where: whereClause
    });

    // Optimized query with selective field inclusion and better ordering
    const users = await prisma.user.findMany({
      where: whereClause,
      select: {
        id: true,
        name: true,
        email: true,
        profile: {
          select: {
            id: true,
            age: true,
            location: true,
            bio: true,
            isOnline: true,
            lastSeen: true,
            verified: true,
            militaryProfile: {
              select: {
                branch: true,
                rank: true,
                yearsOfService: true
              }
            },
            photos: {
              select: {
                id: true,
                url: true,
                isMain: true
              },
              orderBy: {
                isMain: 'desc'
              },
              take: 2 // Reduced for better performance
            },
            interests: {
              select: {
                name: true
              },
              take: 3 // Reduced for better performance
            }
          }
        }
      },
      orderBy: [
        { id: 'asc' } // Simple stable sort for consistent pagination
      ],
      take: Math.min(limit, 50), // Cap at 50 for performance
      skip: offset
    });

    // Transform the data to match the expected format
    const members = users.map(user => ({
      id: user.id,
      name: user.name || 'Unknown',
      age: user.profile?.age || 0,
      rank: user.profile?.militaryProfile?.rank || 'Not specified',
      branch: user.profile?.militaryProfile?.branch || 'Not specified',
      location: user.profile?.location || 'Location not specified',
      bio: user.profile?.bio || 'No bio available',
      interests: user.profile?.interests?.map(interest => interest.name) || [],
      photos: user.profile?.photos.map(photo => photo.url) || [],
      isOnline: user.profile?.isOnline || false,
      isVerified: user.profile?.verified || false,
      distance: '5 km away' // TODO: Calculate actual distance based on coordinates
    }));

    const response = {
      members,
      total: totalCount,
      count: users.length,
      hasMore: offset + users.length < totalCount,
      nextOffset: offset + users.length
    };

    // Cache the response
    cache.set(cacheKey, {
      data: response,
      timestamp: Date.now()
    });

    // Clean up old cache entries (simple cleanup)
    if (cache.size > 100) {
      const oldestKey = cache.keys().next().value;
      cache.delete(oldestKey);
    }

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching discover users:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}