import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

// Validation schema for lifestyle
const lifestyleSchema = z.object({
  drinking: z.string().optional(),
  smoking: z.string().optional(),
  exercise: z.string().optional(),
  diet: z.string().optional(),
  pets: z.string().optional(),
  socialHabits: z.string().optional(),
  livingSituation: z.string().optional(),
  workSchedule: z.string().optional(),
  travelFrequency: z.string().optional(),
});

// GET - Fetch user lifestyle
export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const profile = await prisma.profile.findUnique({
      where: { userId: session.user.id },
      include: {
        lifestyle: true,
      },
    });

    if (!profile) {
      return NextResponse.json(
        { error: 'Profile not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(profile.lifestyle);
  } catch (error) {
    console.error('Error fetching lifestyle:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// PUT - Update user lifestyle
export async function PUT(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = lifestyleSchema.parse(body);

    // First ensure the user has a profile
    let profile = await prisma.profile.findUnique({
      where: { userId: session.user.id },
      include: { lifestyle: true },
    });

    if (!profile) {
      // Create profile if it doesn't exist
      profile = await prisma.profile.create({
        data: { userId: session.user.id },
        include: { lifestyle: true },
      });
    }

    let lifestyle;
    if (profile.lifestyle) {
      // Update existing lifestyle
      lifestyle = await prisma.lifestyle.update({
        where: { profileId: profile.id },
        data: validatedData,
      });
    } else {
      // Create new lifestyle
      lifestyle = await prisma.lifestyle.create({
        data: {
          profileId: profile.id,
          ...validatedData,
        },
      });
    }

    return NextResponse.json({
      message: 'Lifestyle updated successfully',
      lifestyle,
    });
  } catch (error) {
    console.error('Error updating lifestyle:', error);
    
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