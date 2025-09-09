import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';

export async function checkProAccess(): Promise<boolean> {
  try {
    const session = await auth();
    if (!session?.user?.id) return false;

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { 
        subscriptionPlan: true, 
        subscriptionExpiry: true 
      }
    });

    if (!user) return false;

    // Check if user has pro or premium plan
    if (user.subscriptionPlan === 'FREE') return false;

    // Check if subscription hasn't expired
    if (user.subscriptionExpiry && user.subscriptionExpiry < new Date()) {
      // Update expired subscription to FREE
      await prisma.user.update({
        where: { id: session.user.id },
        data: { subscriptionPlan: 'FREE', subscriptionExpiry: null }
      });
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error checking pro access:', error);
    return false;
  }
}

export function getProFeatureMessage(feature: string): string {
  return `${feature} is a Pro feature. Upgrade to Pro to access this functionality.`;
}

export const PRO_FEATURES = {
  MILITARY_HUB: 'Military Hub',
  VIDEO_CALL: 'Video Calls',
  AUDIO_CALL: 'Audio Calls'
} as const;