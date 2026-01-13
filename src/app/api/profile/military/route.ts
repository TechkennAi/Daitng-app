import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

// Validation schema for military profile updates
const militaryProfileSchema = z.object({
  rank: z.string().min(1, 'Rank is required'),
  branch: z.string().min(1, 'Branch is required'),
  yearsOfService: z.number().min(0).max(50),
  occupation: z.string().optional(),
  education: z.string().optional(),
  specialization: z.string().optional(),
  deployments: z.number().min(0).optional(),
  awards: z.string().optional(),
  securityClearance: z.string().optional(),
  currentBase: z.string().optional(),
});

// GET - Fetch military profile
export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // First get the user's profile
    const profile = await prisma.profile.findUnique({
      where: { userId: session.user.id },
      include: {
        militaryProfile: true,
      },
    });

    if (!profile) {
      return NextResponse.json(
        { error: 'Profile not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(profile.militaryProfile);
  } catch (error) {
    console.error('Error fetching military profile:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// PUT - Update military profile
export async function PUT(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = militaryProfileSchema.parse(body);

    // First ensure the user has a profile
    let profile = await prisma.profile.findUnique({
      where: { userId: session.user.id },
      include: { militaryProfile: true },
    });

    if (!profile) {
      // Create profile if it doesn't exist
      profile = await prisma.profile.create({
        data: { userId: session.user.id },
        include: { militaryProfile: true },
      });
    }

    let militaryProfile;
    if (profile.militaryProfile) {
      // Update existing military profile
      militaryProfile = await prisma.militaryProfile.update({
        where: { profileId: profile.id },
        data: validatedData,
      });
    } else {
      // Create new military profile
      militaryProfile = await prisma.militaryProfile.create({
        data: {
          profileId: profile.id,
          ...validatedData,
        },
      });
    }

    return NextResponse.json({
      message: 'Military profile updated successfully',
      militaryProfile,
    });
  } catch (error) {
    console.error('Error updating military profile:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid input data', details: error.issues },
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