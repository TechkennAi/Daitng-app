import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

// Validation schema for personality traits
const personalitySchema = z.object({
  traits: z.array(z.object({
    trait: z.string().min(1, 'Trait name is required'),
    percentage: z.number().min(0).max(100),
  })),
});

// GET - Fetch user personality traits
export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const profile = await prisma.profile.findUnique({
      where: { userId: session.user.id },
      include: {
        personalityTraits: true,
      },
    });

    if (!profile) {
      return NextResponse.json(
        { error: 'Profile not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(profile.personalityTraits);
  } catch (error) {
    console.error('Error fetching personality traits:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// PUT - Update user personality traits (replace all)
export async function PUT(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = personalitySchema.parse(body);

    // First ensure the user has a profile
    let profile = await prisma.profile.findUnique({
      where: { userId: session.user.id },
    });

    if (!profile) {
      // Create profile if it doesn't exist
      profile = await prisma.profile.create({
        data: { userId: session.user.id },
      });
    }

    // Delete existing personality traits and create new ones
    await prisma.personalityTrait.deleteMany({
      where: { profileId: profile.id },
    });

    const traits = await prisma.personalityTrait.createMany({
      data: validatedData.traits.map(trait => ({
        profileId: profile.id,
        trait: trait.trait,
        percentage: trait.percentage,
      })),
    });

    // Fetch the updated traits
    const updatedTraits = await prisma.personalityTrait.findMany({
      where: { profileId: profile.id },
    });

    return NextResponse.json({
      message: 'Personality traits updated successfully',
      traits: updatedTraits,
    });
  } catch (error) {
    console.error('Error updating personality traits:', error);
    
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