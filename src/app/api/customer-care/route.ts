import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { verifyAdminToken } from '@/lib/admin-auth';
import { z } from 'zod';

const customerCareSchema = z.object({
  email: z.string().email(),
  name: z.string().optional(),
  subject: z.string().min(1, 'Subject is required'),
  priority: z.enum(['Low', 'Medium', 'High', 'Urgent']),
  message: z.string().min(10, 'Message must be at least 10 characters long'),
});

// POST - Submit a customer care request
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    const body = await request.json();
    
    // Validate the request data
    const validatedData = customerCareSchema.parse(body);
    
    // Create the customer care submission
    const submission = await prisma.customerCare.create({
      data: {
        userId: session?.user?.id || null,
        email: validatedData.email,
        name: validatedData.name || session?.user?.name || null,
        subject: validatedData.subject,
        priority: validatedData.priority,
        message: validatedData.message,
        status: 'open',
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Your support request has been submitted successfully. We will get back to you soon.',
      submissionId: submission.id,
    });

  } catch (error) {
    console.error('Customer care submission error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid input data', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// GET - Get customer care submissions (admin only)
export async function GET(request: NextRequest) {
  try {
    // Verify admin authentication
    const admin = verifyAdminToken(request);
    if (!admin) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const priority = searchParams.get('priority');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const skip = (page - 1) * limit;

    // Build where clause
    const where: any = {};
    if (status) where.status = status;
    if (priority) where.priority = priority;

    // Get submissions with pagination
    const [submissions, total] = await Promise.all([
      prisma.customerCare.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
        skip,
        take: limit,
      }),
      prisma.customerCare.count({ where }),
    ]);

    return NextResponse.json({
      submissions,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });

  } catch (error) {
    console.error('Error fetching customer care submissions:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}