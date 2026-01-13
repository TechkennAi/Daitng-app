import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyAdminToken } from '@/lib/admin-auth';

// GET - Fetch all users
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

    // Fetch users with their profiles, subscriptions, and payments
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
        emailVerified: true,
        createdAt: true,
        updatedAt: true,
        profile: {
          select: {
            age: true,
            location: true,
            militaryProfile: {
              select: {
                branch: true
              }
            },
            verified: true,
            isOnline: true,
            lastSeen: true
          }
        },
        subscription: {
          select: {
            id: true,
            planId: true,
            planName: true,
            startDate: true,
            endDate: true,
            isActive: true,
            amount: true,
            currency: true
          }
        },
        payments: {
          select: {
            id: true,
            reference: true,
            amount: true,
            status: true,
            planName: true,
            paidAt: true,
            createdAt: true
          },
          orderBy: {
            createdAt: 'desc'
          },
          take: 5 // Get last 5 payments
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    // Transform data to match the expected format
    const transformedUsers = users.map(user => ({
      id: user.id,
      name: user.name,
      email: user.email,
      image: user.image,
      dateOfBirth: user.profile?.age ? new Date(Date.now() - (user.profile.age * 365.25 * 24 * 60 * 60 * 1000)).toISOString() : null,
      militaryBranch: user.profile?.militaryProfile?.branch || null,
      createdAt: user.createdAt.toISOString(),
      updatedAt: user.updatedAt.toISOString(),
      emailVerified: user.emailVerified?.toISOString() || null,
      verified: user.profile?.verified || false,
      isOnline: user.profile?.isOnline || false,
      lastSeen: user.profile?.lastSeen?.toISOString() || null,
      subscription: user.subscription ? {
        id: user.subscription.id,
        planId: user.subscription.planId,
        planName: user.subscription.planName,
        status: user.subscription.isActive ? 'active' : 'inactive',
        startDate: user.subscription.startDate.toISOString(),
        endDate: user.subscription.endDate.toISOString(),
        amount: user.subscription.amount,
        currency: user.subscription.currency
      } : null,
      payments: user.payments.map(payment => ({
        id: payment.id,
        reference: payment.reference,
        amount: payment.amount,
        status: payment.status,
        planName: payment.planName,
        paidAt: payment.paidAt?.toISOString() || null,
        createdAt: payment.createdAt.toISOString()
      })),
      totalPaid: user.payments
        .filter(p => p.status === 'success')
        .reduce((sum, p) => sum + p.amount, 0),
      lastPayment: user.payments.length > 0 ? user.payments[0] : null,
      location: user.profile?.location || null
    }));

    return NextResponse.json({
      success: true,
      users: transformedUsers,
      total: transformedUsers.length
    });

  } catch (error) {
    console.error('Error fetching users:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// DELETE - Delete a user
export async function DELETE(request: NextRequest) {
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
    const userId = searchParams.get('id');

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      );
    }

    // Delete user and all related data (Prisma will handle cascading)
    await prisma.user.delete({
      where: { id: userId }
    });

    return NextResponse.json({
      success: true,
      message: 'User deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting user:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}