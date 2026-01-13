import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

// Validation schema for preferences
const preferencesSchema = z.object({
  ageRangeMin: z.number().min(18).max(100).optional(),
  ageRangeMax: z.number().min(18).max(100).optional(),
  maxDistance: z.number().min(1).max(1000).optional(),
  relationshipType: z.string().optional(),
  dealBreakers: z.string().optional(), // JSON string
  preferredRank: z.string().optional(),
  preferredBranch: z.string().optional(),
  wantChildren: z.string().optional(),
  religion: z.string().optional(),
  politicalViews: z.string().optional(),
});

// GET - Fetch user preferences
export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const profile = await prisma.profile.findUnique({
      where: { userId: session.user.id },
      include: {
        preferences: true,
      },
    });

    if (!profile) {
      return NextResponse.json(
        { error: 'Profile not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(profile.preferences);
  } catch (error) {
    console.error('Error fetching preferences:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// PUT - Update user preferences
export async function PUT(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = preferencesSchema.parse(body);

    // Validate age range if both min and max are provided
    if (validatedData.ageRangeMin && validatedData.ageRangeMax) {
      if (validatedData.ageRangeMin > validatedData.ageRangeMax) {
        return NextResponse.json(
          { error: 'Minimum age cannot be greater than maximum age' },
          { status: 400 }
        );
      }
    }

    // First ensure the user has a profile
    let profile = await prisma.profile.findUnique({
      where: { userId: session.user.id },
      include: { preferences: true },
    });

    if (!profile) {
      // Create profile if it doesn't exist
      profile = await prisma.profile.create({
        data: { userId: session.user.id },
        include: { preferences: true },
      });
    }

    let preferences;
    if (profile.preferences) {
      // Update existing preferences
      preferences = await prisma.preference.update({
        where: { profileId: profile.id },
        data: validatedData,
      });
    } else {
      // Create new preferences
      preferences = await prisma.preference.create({
        data: {
          profileId: profile.id,
          ...validatedData,
        },
      });
    }

    return NextResponse.json({
      message: 'Preferences updated successfully',
      preferences,
    });
  } catch (error) {
    console.error('Error updating preferences:', error);
    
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