import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';

// POST - Create a like (and potentially a match)
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { targetUserId } = await request.json();
    const currentUserId = session.user.id;

    if (!targetUserId) {
      return NextResponse.json({ error: 'Target user ID is required' }, { status: 400 });
    }

    if (currentUserId === targetUserId) {
      return NextResponse.json({ error: 'Cannot like yourself' }, { status: 400 });
    }

    // Check if like already exists
    const existingLike = await prisma.like.findUnique({
      where: {
        senderId_receiverId: {
          senderId: currentUserId,
          receiverId: targetUserId
        }
      }
    });

    if (existingLike) {
      return NextResponse.json({ error: 'Already liked this user' }, { status: 400 });
    }

    // Create the like
    const like = await prisma.like.create({
      data: {
        senderId: currentUserId,
        receiverId: targetUserId
      }
    });

    // Get sender's profile for notification
    const senderProfile = await prisma.profile.findUnique({
      where: { userId: currentUserId },
      select: { 
        user: {
          select: { name: true }
        }
      }
    });

    const senderName = senderProfile?.user?.name || 'Someone';

    // Create notification for the liked user
    await prisma.notification.create({
      data: {
        userId: targetUserId,
        type: 'like',
        title: 'New Like!',
        message: `${senderName} liked your profile`,
        data: JSON.stringify({
          senderId: currentUserId,
          senderName: senderName
        })
      }
    });

    // Check if the target user has also liked the current user (mutual like = match)
    const mutualLike = await prisma.like.findUnique({
      where: {
        senderId_receiverId: {
          senderId: targetUserId,
          receiverId: currentUserId
        }
      }
    });

    let match = null;
    let isMatch = false;

    if (mutualLike) {
      // Create a match
      const user1Id = currentUserId < targetUserId ? currentUserId : targetUserId;
      const user2Id = currentUserId < targetUserId ? targetUserId : currentUserId;

      match = await prisma.match.create({
        data: {
          user1Id,
          user2Id
        }
      });

      // Create a conversation for the matched users
      const conversation = await prisma.conversation.create({
        data: {
          participant1: user1Id,
          participant2: user2Id
        }
      });

      // Create match notifications for both users
      await prisma.notification.createMany({
        data: [
          {
            userId: currentUserId,
            type: 'match',
            title: 'It\'s a Match!',
            message: `You and ${senderName} matched! Start chatting now.`,
            data: JSON.stringify({
              matchedUserId: targetUserId,
              matchedUserName: senderName
            })
          },
          {
            userId: targetUserId,
            type: 'match',
            title: 'It\'s a Match!',
            message: `You and ${senderName} matched! Start chatting now.`,
            data: JSON.stringify({
              matchedUserId: currentUserId,
              matchedUserName: senderName
            })
          }
        ]
      });

      isMatch = true;
    }

    return NextResponse.json({
      success: true,
      like,
      isMatch,
      match,
      message: isMatch ? 'It\'s a match! You can now chat.' : 'Like sent successfully'
    });
  } catch (error) {
    console.error('Error creating like:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// GET - Get user's likes and matches
export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const currentUserId = session.user.id;
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type'); // 'sent', 'received', 'matches'

    if (type === 'sent') {
      // Get likes sent by current user
      const sentLikes = await prisma.like.findMany({
        where: {
          senderId: currentUserId
        },
        include: {
          receiver: {
            include: {
              profile: {
                include: {
                  photos: {
                    where: { isMain: true },
                    take: 1
                  }
                }
              }
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        }
      });

      return NextResponse.json({ likes: sentLikes });
    }

    if (type === 'received') {
      // Get likes received by current user
      const receivedLikes = await prisma.like.findMany({
        where: {
          receiverId: currentUserId
        },
        include: {
          sender: {
            include: {
              profile: {
                include: {
                  photos: {
                    where: { isMain: true },
                    take: 1
                  }
                }
              }
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        }
      });

      return NextResponse.json({ likes: receivedLikes });
    }

    if (type === 'matches') {
      // Get matches for current user
      const matches = await prisma.match.findMany({
        where: {
          OR: [
            { user1Id: currentUserId },
            { user2Id: currentUserId }
          ]
        },
        include: {
          user1: {
            include: {
              profile: {
                include: {
                  photos: {
                    where: { isMain: true },
                    take: 1
                  }
                }
              }
            }
          },
          user2: {
            include: {
              profile: {
                include: {
                  photos: {
                    where: { isMain: true },
                    take: 1
                  }
                }
              }
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        }
      });

      return NextResponse.json({ matches });
    }

    return NextResponse.json({ error: 'Invalid type parameter' }, { status: 400 });
  } catch (error) {
    console.error('Error fetching likes/matches:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// DELETE - Remove a like
export async function DELETE(request: NextRequest) {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { targetUserId } = await request.json();
    const currentUserId = session.user.id;

    if (!targetUserId) {
      return NextResponse.json({ error: 'Target user ID is required' }, { status: 400 });
    }

    // Remove the like
    await prisma.like.delete({
      where: {
        senderId_receiverId: {
          senderId: currentUserId,
          receiverId: targetUserId
        }
      }
    });

    return NextResponse.json({ success: true, message: 'Like removed successfully' });
  } catch (error) {
    console.error('Error removing like:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}