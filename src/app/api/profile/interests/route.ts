import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

// Validation schema for interests
const interestsSchema = z.object({
  interests: z.array(z.object({
    name: z.string().min(1, 'Interest name is required'),
    category: z.string().min(1, 'Category is required'),
  })),
});

// GET - Fetch user interests
export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const profile = await prisma.profile.findUnique({
      where: { userId: session.user.id },
      include: {
        interests: true,
      },
    });

    if (!profile) {
      return NextResponse.json(
        { error: 'Profile not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(profile.interests);
  } catch (error) {
    console.error('Error fetching interests:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// PUT - Update user interests (replace all)
export async function PUT(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = interestsSchema.parse(body);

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

    // Delete existing interests and create new ones
    await prisma.interest.deleteMany({
      where: { profileId: profile.id },
    });

    const interests = await prisma.interest.createMany({
      data: validatedData.interests.map(interest => ({
        profileId: profile.id,
        name: interest.name,
        category: interest.category,
      })),
    });

    // Fetch the updated interests
    const updatedInterests = await prisma.interest.findMany({
      where: { profileId: profile.id },
    });

    return NextResponse.json({
      message: 'Interests updated successfully',
      interests: updatedInterests,
    });
  } catch (error) {
    console.error('Error updating interests:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { message: 'Invalid input data', details: error.format() },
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