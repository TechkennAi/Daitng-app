import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import path from 'path';
import fs from 'fs';

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: { subscription: true, paystackSubscription: true },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const now = new Date();
    const isProActive = user.subscription
      ? user.subscription.isActive &&
        user.subscription.status === 'active' &&
        new Date(user.subscription.endDate) > now
      : user.paystackSubscription
        ? user.paystackSubscription.status === 'active' &&
          new Date(user.paystackSubscription.currentPeriodEnd) > now
        : false;

    if (!isProActive) {
      return NextResponse.json({ error: 'Pro subscription required' }, { status: 403 });
    }

    const form = await request.formData();
    const file = form.get('file');
    if (!(file instanceof Blob)) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const ext = (file.type && file.type.includes('webm')) ? 'webm' : (file.type.includes('ogg') ? 'ogg' : 'wav');
    const filename = `${Date.now()}_${session.user.id}.${ext}`;
    const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'voices');
    fs.mkdirSync(uploadDir, { recursive: true });
    const filePath = path.join(uploadDir, filename);
    fs.writeFileSync(filePath, buffer);

    const url = `/uploads/voices/${filename}`;
    return NextResponse.json({ url }, { status: 200 });
  } catch (error) {
    console.error('Voice upload error:', error);
    return NextResponse.json({ error: 'Failed to upload voice note' }, { status: 500 });
  }
}
