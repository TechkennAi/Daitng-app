const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function seedMessages() {
  try {
    console.log('Seeding test data for messaging...');

    // Create test users
    const user1 = await prisma.user.upsert({
      where: { email: 'john@example.com' },
      update: {},
      create: {
        email: 'john@example.com',
        name: 'John Smith',
        emailVerified: new Date(),
      },
    });

    const user2 = await prisma.user.upsert({
      where: { email: 'jane@example.com' },
      update: {},
      create: {
        email: 'jane@example.com',
        name: 'Jane Doe',
        emailVerified: new Date(),
      },
    });

    console.log('Created test users:', { user1: user1.name, user2: user2.name });

    // Create a conversation between them
    const conversation = await prisma.conversation.upsert({
      where: {
        id: 'test-conversation-1',
      },
      update: {},
      create: {
        id: 'test-conversation-1',
        participant1: user1.id,
        participant2: user2.id,
        lastMessage: 'Hello! How are you?',
        lastMessageAt: new Date(),
      },
    });

    // Create some test messages
    const messages = [
      {
        id: 'msg-1',
        conversationId: conversation.id,
        senderId: user1.id,
        content: 'Hello! How are you?',
        createdAt: new Date(Date.now() - 60000), // 1 minute ago
      },
      {
        id: 'msg-2',
        conversationId: conversation.id,
        senderId: user2.id,
        content: 'Hi John! I\'m doing great, thanks for asking. How about you?',
        createdAt: new Date(Date.now() - 30000), // 30 seconds ago
      },
      {
        id: 'msg-3',
        conversationId: conversation.id,
        senderId: user1.id,
        content: 'I\'m doing well too! Would you like to chat more?',
        createdAt: new Date(), // now
      },
    ];

    for (const messageData of messages) {
      await prisma.message.upsert({
        where: { id: messageData.id },
        update: {},
        create: messageData,
      });
    }

    console.log('Created test messages:', messages.length);
    console.log('\nTest data seeded successfully!');
    console.log('\nYou can now test messaging with these users:');
    console.log('- User 1:', user1.email, '(', user1.name, ')');
    console.log('- User 2:', user2.email, '(', user2.name, ')');
    console.log('\nTo test, sign in as one of these users and navigate to /messages');

  } catch (error) {
    console.error('Error seeding data:', error);
  } finally {
    await prisma.$disconnect();
  }
}

seedMessages();