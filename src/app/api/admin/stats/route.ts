import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdminAuth } from '@/lib/admin-auth';

export async function GET(request: NextRequest) {
  try {
    console.log('Admin stats API called');
    
    // Verify admin authentication
    const adminAuth = requireAdminAuth(request);
    console.log('Admin auth result:', adminAuth);
    
    if (!adminAuth) {
      console.log('Admin auth failed');
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }
    
    console.log('Admin auth successful, fetching stats...');

    // Get current date for today's stats
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Fetch statistics
    const [totalUsers, totalMembers, reportedAccounts, newUsersToday] = await Promise.all([
      // Total users count
      prisma.user.count(),
      
      // Active members (users with complete profiles)
      prisma.user.count({
        where: {
          AND: [
            { name: { not: null } },
            { image: { not: null } },
            { dateOfBirth: { not: null } }
          ]
        }
      }),
      
      // Reported accounts count (you'll need to create a reports table)
      // For now, returning 0 as placeholder
      Promise.resolve(0),
      
      // New users registered today
      prisma.user.count({
        where: {
          createdAt: {
            gte: today,
            lt: tomorrow
          }
        }
      })
    ]);

    // Additional stats
    const activeUsers = await prisma.user.count({
      where: {
        updatedAt: {
          gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) // Last 7 days
        }
      }
    });

    return NextResponse.json({
      totalUsers,
      totalMembers,
      reportedAccounts,
      newUsersToday,
      activeUsers
    });

  } catch (error) {
    console.error('Admin stats error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}