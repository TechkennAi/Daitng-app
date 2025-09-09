import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';

// Validation schema for photo operations
const photoSchema = z.object({
  isMain: z.boolean().optional(),
});

const deletePhotoSchema = z.object({
  photoId: z.string().min(1, 'Photo ID is required'),
});

// GET - Fetch user photos
export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const profile = await prisma.profile.findUnique({
      where: { userId: session.user.id },
      include: {
        photos: {
          orderBy: [
            { isMain: 'desc' },
            { createdAt: 'asc' }
          ]
        },
      },
    });

    // If no profile exists, return empty array instead of 404
    if (!profile) {
      console.log('No profile found for user, returning empty photos array');
      return NextResponse.json([]);
    }

    return NextResponse.json(profile.photos);
  } catch (error) {
    console.error('Error fetching photos:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// POST - Upload new photo
export async function POST(request: NextRequest) {
  try {
    console.log('=== Photo Upload API Called ===');
    const session = await auth();
    console.log('Session:', session ? { userId: session.user?.id, email: session.user?.email } : 'No session');
    
    if (!session?.user?.id) {
      console.log('❌ Unauthorized: No session or user ID');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    console.log('✅ User authenticated:', session.user.id);

    const formData = await request.formData();
    const file = formData.get('file') as File;
    const isMain = formData.get('isMain') === 'true';

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      );
    }

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: 'Invalid file type. Only JPEG, PNG, and WebP are allowed.' },
        { status: 400 }
      );
    }

    // Validate file size (5MB max)
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      return NextResponse.json(
        { error: 'File size too large. Maximum size is 5MB.' },
        { status: 400 }
      );
    }

    // First check if the user exists in the database
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
    });

    if (!user) {
      console.log('❌ User not found in database:', session.user.id);
      return NextResponse.json(
        { error: 'User not found. Please sign in again.' },
        { status: 404 }
      );
    }

    console.log('✅ User found in database:', user.id);

    // First ensure the user has a profile
    let profile = await prisma.profile.findUnique({
      where: { userId: session.user.id },
      include: { photos: true },
    });

    if (!profile) {
      console.log('📝 Creating new profile for user:', session.user.id);
      // Create profile if it doesn't exist
      profile = await prisma.profile.create({
        data: { userId: session.user.id },
        include: { photos: true },
      });
      console.log('✅ Profile created successfully:', profile.id);
    }

    // Check photo limit (max 6 photos)
    if (profile.photos.length >= 6) {
      return NextResponse.json(
        { error: 'Maximum of 6 photos allowed' },
        { status: 400 }
      );
    }

    // Create uploads directory if it doesn't exist
    const uploadsDir = join(process.cwd(), 'public', 'uploads', 'profiles');
    if (!existsSync(uploadsDir)) {
      await mkdir(uploadsDir, { recursive: true });
    }

    // Generate unique filename
    const timestamp = Date.now();
    const extension = file.name.split('.').pop();
    const filename = `${session.user.id}_${timestamp}.${extension}`;
    const filepath = join(uploadsDir, filename);

    // Save file
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    await writeFile(filepath, buffer);

    // If this is set as main photo, update existing main photo
    if (isMain) {
      await prisma.photo.updateMany({
        where: {
          profileId: profile.id,
          isMain: true,
        },
        data: {
          isMain: false,
        },
      });
    }

    // Create photo record
    const photo = await prisma.photo.create({
      data: {
        profileId: profile.id,
        url: `/uploads/profiles/${filename}`,
        isMain: isMain || profile.photos.length === 0, // First photo is automatically main
      },
    });

    return NextResponse.json({
      message: 'Photo uploaded successfully',
      photo,
    });
  } catch (error) {
    console.error('Error uploading photo:', error);
    console.error('Error stack:', error.stack);
    console.error('Error details:', {
      name: error.name,
      message: error.message,
      cause: error.cause
    });
    return NextResponse.json(
      { error: 'Internal server error', details: error.message },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// PUT - Update photo (set as main)
export async function PUT(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { photoId, isMain } = body;

    if (!photoId) {
      return NextResponse.json(
        { error: 'Photo ID is required' },
        { status: 400 }
      );
    }

    // Verify photo belongs to user
    const photo = await prisma.photo.findFirst({
      where: {
        id: photoId,
        profile: {
          userId: session.user.id,
        },
      },
      include: {
        profile: true,
      },
    });

    if (!photo) {
      return NextResponse.json(
        { error: 'Photo not found' },
        { status: 404 }
      );
    }

    if (isMain) {
      // Remove main status from other photos
      await prisma.photo.updateMany({
        where: {
          profileId: photo.profileId,
          isMain: true,
        },
        data: {
          isMain: false,
        },
      });
    }

    // Update the photo
    const updatedPhoto = await prisma.photo.update({
      where: { id: photoId },
      data: { isMain },
    });

    return NextResponse.json({
      message: 'Photo updated successfully',
      photo: updatedPhoto,
    });
  } catch (error) {
    console.error('Error updating photo:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// DELETE - Delete photo
export async function DELETE(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const photoId = searchParams.get('photoId');

    if (!photoId) {
      return NextResponse.json(
        { error: 'Photo ID is required' },
        { status: 400 }
      );
    }

    // Verify photo belongs to user
    const photo = await prisma.photo.findFirst({
      where: {
        id: photoId,
        profile: {
          userId: session.user.id,
        },
      },
    });

    if (!photo) {
      return NextResponse.json(
        { error: 'Photo not found' },
        { status: 404 }
      );
    }

    // Delete photo record
    await prisma.photo.delete({
      where: { id: photoId },
    });

    // TODO: Delete physical file from filesystem
    // This would require additional file system operations

    return NextResponse.json({
      message: 'Photo deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting photo:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// Handle OPTIONS for CORS
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}