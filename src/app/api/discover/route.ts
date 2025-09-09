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
    
    // Get query parameters for filtering
    const ageMin = parseInt(searchParams.get('ageMin') || '18');
    const ageMax = parseInt(searchParams.get('ageMax') || '65');
    const maxDistance = parseInt(searchParams.get('maxDistance') || '50');
    const branch = searchParams.get('branch');
    const limit = parseInt(searchParams.get('limit') || '10');
    const offset = parseInt(searchParams.get('offset') || '0');

    // Build where clause for filtering
    const whereClause: any = {
      userId: {
        not: currentUserId // Exclude current user
      },
      OR: [
        {
          age: {
            gte: ageMin,
            lte: ageMax
          }
        },
        {
          age: null // Include users with no age specified
        }
      ]
    };

    // Add branch filter if specified
    if (branch && branch !== 'all') {
      whereClause.militaryProfile = {
        branch: branch
      };
    }

    // Create cache key
    const cacheKey = `discover_${currentUserId}_${ageMin}_${ageMax}_${maxDistance}_${branch}_${limit}_${offset}`;
    
    // Check cache first
    const cached = cache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      return NextResponse.json(cached.data);
    }

    // Optimized query with selective field inclusion
    const profiles = await prisma.profile.findMany({
      where: whereClause,
      select: {
        id: true,
        userId: true,
        age: true,
        location: true,
        bio: true,
        isOnline: true,
        lastSeen: true,
        verified: true,
        user: {
          select: {
            id: true,
            name: true
          }
        },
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
          take: 3 // Limit photos for performance
        },
        interests: {
          select: {
            name: true
          },
          take: 5 // Limit interests for performance
        }
      },
      orderBy: [
        { isOnline: 'desc' },
        { lastSeen: 'desc' }
      ],
      take: limit,
      skip: offset
    });

    // Transform the data to match the expected format
    const members = profiles.map(profile => ({
      id: profile.userId,
      name: profile.user.name || 'Unknown',
      age: profile.age || 0,
      rank: profile.militaryProfile?.rank || 'Not specified',
      branch: profile.militaryProfile?.branch || 'Not specified',
      location: profile.location || 'Location not specified',
      bio: profile.bio || 'No bio available',
      interests: profile.interests?.map(interest => interest.name) || [],
      photos: profile.photos.map(photo => photo.url) || [],
      isOnline: profile.isOnline || false,
      isVerified: profile.verified || false,
      distance: '5 km away' // TODO: Calculate actual distance based on coordinates
    }));

    const response = {
      members,
      total: profiles.length,
      hasMore: profiles.length === limit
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