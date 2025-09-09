import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { auth } from '@/auth';

const prisma = new PrismaClient();

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { subject, category, description, priority, userEmail, userName } = body;

    if (!subject || !description) {
      return NextResponse.json(
        { error: 'Subject and description are required' },
        { status: 400 }
      );
    }

    // Create the complaint in the database
    const complaint = await prisma.customerComplaint.create({
      data: {
        subject,
        category: category || 'other',
        description,
        priority: priority || 'medium',
        userEmail: userEmail || session.user?.email || '',
        userName: userName || session.user?.name || 'Anonymous',
        status: 'open',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    });

    return NextResponse.json(
      { 
        message: 'Complaint submitted successfully',
        complaintId: complaint.id 
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating complaint:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Only allow admins to view all complaints
    const user = await prisma.user.findUnique({
      where: { email: session.user?.email || '' },
    });

    if (user?.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const complaints = await prisma.customerComplaint.findMany({
      orderBy: {
        createdAt: 'desc',
      },
    });

    return NextResponse.json(complaints);
  } catch (error) {
    console.error('Error fetching complaints:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Only allow admins to update complaints
    const user = await prisma.user.findUnique({
      where: { email: session.user?.email || '' },
    });

    if (user?.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json();
    const { id, status, adminResponse } = body;

    if (!id) {
      return NextResponse.json(
        { error: 'Complaint ID is required' },
        { status: 400 }
      );
    }

    const updatedComplaint = await prisma.customerComplaint.update({
      where: { id },
      data: {
        status: status || 'open',
        adminResponse: adminResponse || null,
        updatedAt: new Date(),
      },
    });

    return NextResponse.json({
      message: 'Complaint updated successfully',
      complaint: updatedComplaint,
    });
  } catch (error) {
    console.error('Error updating complaint:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}