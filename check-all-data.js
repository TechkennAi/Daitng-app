const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function checkAllData() {
  try {
    console.log('=== DATABASE OVERVIEW ===\n');
    
    // Users
    const users = await prisma.user.findMany({
      include: {
        profile: {
          include: {
            photos: true,
            interests: true,
            personalityTraits: true,
            militaryProfile: true
          }
        }
      }
    });
    
    console.log(`📊 Total Users: ${users.length}\n`);
    
    for (const user of users) {
      console.log(`👤 User: ${user.name} (${user.email})`);
      console.log(`   ID: ${user.id}`);
      console.log(`   Created: ${user.createdAt}`);
      
      if (user.profile) {
        console.log(`   📝 Profile: ${user.profile.id}`);
        console.log(`   📸 Photos: ${user.profile.photos.length}`);
        
        if (user.profile.photos.length > 0) {
          user.profile.photos.forEach((photo, index) => {
            console.log(`      Photo ${index + 1}: ${photo.url} ${photo.isMain ? '(Main)' : ''}`);
          });
        }
        
        console.log(`   🎯 Interests: ${user.profile.interests.length}`);
        console.log(`   🧠 Personality Traits: ${user.profile.personalityTraits.length}`);
        console.log(`   🪖 Military Profile: ${user.profile.militaryProfile ? 'Yes' : 'No'}`);
      } else {
        console.log(`   ❌ No profile`);
      }
      console.log('');
    }
    
    // Notifications
    const notifications = await prisma.notification.findMany({
      include: {
        user: {
          select: {
            name: true,
            email: true
          }
        }
      }
    });
    
    console.log(`🔔 Total Notifications: ${notifications.length}\n`);
    
    if (notifications.length > 0) {
      notifications.forEach((notif, index) => {
        console.log(`Notification ${index + 1}:`);
        console.log(`   Type: ${notif.type}`);
        console.log(`   Title: ${notif.title}`);
        console.log(`   Message: ${notif.message}`);
        console.log(`   Read: ${notif.read}`);
        console.log(`   Data: ${notif.data}`);
        
        // Parse data to show senderId
        let parsedData = null;
        try {
          parsedData = notif.data ? JSON.parse(notif.data) : null;
        } catch (error) {
          console.log(`   Data Parse Error: ${error.message}`);
        }
        
        if (parsedData) {
          console.log(`   SenderId: ${parsedData.senderId || 'None'}`);
          console.log(`   SenderName: ${parsedData.senderName || 'None'}`);
        }
        
        console.log(`   User: ${notif.user.name} (${notif.user.email})`);
        console.log(`   Created: ${notif.createdAt}`);
        console.log('');
      });
    }
    
    // Messages
    const messages = await prisma.message.findMany({
      include: {
        sender: {
          select: {
            name: true,
            email: true
          }
        },
        conversation: {
          include: {
            user1: {
              select: {
                name: true,
                email: true
              }
            },
            user2: {
              select: {
                name: true,
                email: true
              }
            }
          }
        }
      }
    });
    
    console.log(`💬 Total Messages: ${messages.length}\n`);
    
    if (messages.length > 0) {
      messages.forEach((msg, index) => {
        const receiver = msg.conversation.user1.email === msg.sender.email ? msg.conversation.user2 : msg.conversation.user1;
        console.log(`Message ${index + 1}:`);
        console.log(`   From: ${msg.sender.name} (${msg.sender.email})`);
        console.log(`   To: ${receiver.name} (${receiver.email})`);
        console.log(`   Content: ${msg.content}`);
        console.log(`   Read: ${msg.read}`);
        console.log(`   Sent: ${msg.createdAt}`);
        console.log('');
      });
    }
    
    // Likes
    const likes = await prisma.like.findMany({
      include: {
        sender: {
          select: {
            name: true,
            email: true
          }
        },
        receiver: {
          select: {
            name: true,
            email: true
          }
        }
      }
    });
    
    console.log(`❤️ Total Likes: ${likes.length}\n`);
    
    if (likes.length > 0) {
      likes.forEach((like, index) => {
        console.log(`Like ${index + 1}:`);
        console.log(`   ${like.sender.name} liked ${like.receiver.name}`);
        console.log(`   Created: ${like.createdAt}`);
        console.log('');
      });
    }
    
    // Matches
    const matches = await prisma.match.findMany({
      include: {
        user1: {
          select: {
            name: true,
            email: true
          }
        },
        user2: {
          select: {
            name: true,
            email: true
          }
        }
      }
    });
    
    console.log(`💕 Total Matches: ${matches.length}\n`);
    
    if (matches.length > 0) {
      matches.forEach((match, index) => {
        console.log(`Match ${index + 1}:`);
        console.log(`   ${match.user1.name} ↔ ${match.user2.name}`);
        console.log(`   Created: ${match.createdAt}`);
        console.log('');
      });
    }
    
  } catch (error) {
    console.error('Error checking database:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkAllData();