import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check for active subscription from both models
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: {
        subscription: true,
        paystackSubscription: true,
      },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Check active subscription - prioritize Subscription model first
    let isProActive = false;
    let subscription = null;

    if (user.subscription) {
      const now = new Date();
      isProActive = user.subscription.isActive && 
                   user.subscription.status === 'active' && 
                   new Date(user.subscription.endDate) > now;
      subscription = {
        id: user.subscription.id,
        planName: user.subscription.planName,
        status: user.subscription.status,
        startDate: user.subscription.startDate,
        endDate: user.subscription.endDate,
        isActive: user.subscription.isActive,
      };
    } else if (user.paystackSubscription) {
      // Fallback to UserSubscription model
      const now = new Date();
      isProActive = user.paystackSubscription.status === 'active' && 
                   new Date(user.paystackSubscription.currentPeriodEnd) > now;
      subscription = {
        id: user.paystackSubscription.id,
        planName: user.paystackSubscription.planId,
        status: user.paystackSubscription.status,
        startDate: user.paystackSubscription.currentPeriodStart,
        endDate: user.paystackSubscription.currentPeriodEnd,
        isActive: isProActive,
      };
    }

    return NextResponse.json({
      isProActive,
      subscription,
      userId: user.id,
    });
  } catch (error) {
    console.error('Error checking subscription status:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}