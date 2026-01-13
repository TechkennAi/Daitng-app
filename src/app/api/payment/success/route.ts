import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';

// Helper to add months/days based on planId
function calculateEndDate(start: Date, planId: string) {
  const id = (planId || '').toLowerCase();
  const end = new Date(start);
  if (id.includes('3') || id.includes('3-month')) {
    end.setMonth(end.getMonth() + 3);
  } else if (id.includes('6') || id.includes('6-month')) {
    end.setMonth(end.getMonth() + 6);
  } else {
    // Default 1 month
    end.setMonth(end.getMonth() + 1);
  }
  return end;
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const reference: string | undefined = body?.reference;
    const amountInput: number | string | undefined = body?.amount; // naira
    const planId: string = body?.planId || '1-month';
    const planName: string = body?.planName || 'Pro';
    const provider: string = 'paystack';

    if (!reference) {
      return NextResponse.json({ error: 'Payment reference is required' }, { status: 400 });
    }
    const amountNaira = typeof amountInput === 'string' ? parseFloat(amountInput) : Number(amountInput);
    if (!amountNaira || isNaN(amountNaira) || amountNaira <= 0) {
      return NextResponse.json({ error: 'Valid amount (naira) is required' }, { status: 400 });
    }

    const amountKobo = Math.round(amountNaira * 100);
    const userId = session.user.id;
    const now = new Date();
    const endDate = calculateEndDate(now, planId);

    // Ensure payment is recorded (idempotent by reference)
    const existingPayment = await prisma.payment.findUnique({ where: { reference } });
    if (!existingPayment) {
      await prisma.payment.create({
        data: {
          userId,
          reference,
          amount: amountNaira,
          currency: 'NGN',
          status: 'success',
          provider,
          planId,
          planName,
          paidAt: now,
          gatewayResponse: undefined,
          metadata: JSON.stringify({ planId, planName }),
        },
      });
    } else if (existingPayment.status !== 'success') {
      await prisma.payment.update({
        where: { reference },
        data: {
          status: 'success',
          paidAt: now,
          planId,
          planName,
        },
      });
    }

    // Activate/extend subscription via upsert
    const subscription = await prisma.subscription.upsert({
      where: { userId },
      create: {
        userId,
        planId,
        planName,
        amount: amountKobo,
        currency: 'NGN',
        status: 'active',
        startDate: now,
        endDate,
        isActive: true,
        autoRenew: false,
      },
      update: {
        planId,
        planName,
        amount: amountKobo,
        status: 'active',
        startDate: now,
        endDate,
        isActive: true,
      },
      include: { user: true },
    });

    // Optional: create a notification for payment success
    try {
      await prisma.notification.create({
        data: {
          userId,
          type: 'payment_success',
          title: 'Payment Successful',
          message: `Your ${planName} plan is now active. Ref: ${reference}`,
          data: JSON.stringify({ reference, amountNaira, planId }),
        },
      });
    } catch (e) {
      // Non-blocking; ignore notification failures
      console.warn('Notification creation failed:', e);
    }

    return NextResponse.json({
      success: true,
      proEnabled: true,
      subscription: {
        planId: subscription.planId,
        planName: subscription.planName,
        startDate: subscription.startDate,
        endDate: subscription.endDate,
        isActive: subscription.isActive,
      },
      reference,
    });
  } catch (error) {
    console.error('Payment success handler error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}