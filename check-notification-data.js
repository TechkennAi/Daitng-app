const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkNotificationData() {
  try {
    console.log('Mark Steward ID length:', 'cmf4zejar0000m7yklhk3qsv9'.length);
    
    // Check notifications for Mark Steward
    const notifications = await prisma.notification.findMany({
      where: {
        OR: [
          { data: { contains: 'cmf4zejar0000m7yklhk3qsv9' } },
          { message: { contains: 'Mark Steward' } }
        ]
      }
    });
    
    console.log('\nNotifications related to Mark Steward:');
    notifications.forEach((notif, index) => {
      console.log(`\nNotification ${index + 1}:`);
      console.log(`  ID: ${notif.id}`);
      console.log(`  Type: ${notif.type}`);
      console.log(`  Title: ${notif.title}`);
      console.log(`  Message: ${notif.message}`);
      console.log(`  Data: ${notif.data}`);
      
      // Parse data to check senderId
      if (notif.data) {
        try {
          const parsedData = JSON.parse(notif.data);
          console.log(`  Parsed senderId: ${parsedData.senderId}`);
          console.log(`  SenderId length: ${parsedData.senderId ? parsedData.senderId.length : 'undefined'}`);
        } catch (error) {
          console.log(`  Data parse error: ${error.message}`);
        }
      }
    });
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkNotificationData();