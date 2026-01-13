const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');

const prisma = new PrismaClient();

async function restoreDatabase(backupFilePath) {
  try {
    console.log('🔄 Starting database restore...');
    
    // Check if backup file exists
    if (!fs.existsSync(backupFilePath)) {
      throw new Error(`Backup file not found: ${backupFilePath}`);
    }

    // Read backup file
    const backupData = JSON.parse(fs.readFileSync(backupFilePath, 'utf8'));
    
    if (!backupData.data) {
      throw new Error('Invalid backup file format');
    }

    console.log(`📅 Backup created: ${backupData.timestamp}`);
    console.log('⚠️  WARNING: This will clear all existing data!');
    
    // Clear existing data (in reverse order due to foreign key constraints)
    console.log('🗑️  Clearing existing data...');
    await prisma.groupPostComment.deleteMany();
    await prisma.groupPostLike.deleteMany();
    await prisma.groupPost.deleteMany();
    await prisma.groupMember.deleteMany();
    await prisma.militaryGroup.deleteMany();
    await prisma.comment.deleteMany();
    await prisma.storyView.deleteMany();
    await prisma.story.deleteMany();
    await prisma.subscription.deleteMany();
    await prisma.customerCare.deleteMany();
    await prisma.postLike.deleteMany();
    await prisma.post.deleteMany();
    await prisma.notification.deleteMany();
    await prisma.match.deleteMany();
    await prisma.like.deleteMany();
    await prisma.message.deleteMany();
    await prisma.conversation.deleteMany();
    await prisma.preference.deleteMany();
    await prisma.lifestyle.deleteMany();
    await prisma.personalityTrait.deleteMany();
    await prisma.interest.deleteMany();
    await prisma.photo.deleteMany();
    await prisma.militaryProfile.deleteMany();
    await prisma.profile.deleteMany();
    await prisma.emailVerification.deleteMany();
    await prisma.passwordResetToken.deleteMany();
    await prisma.verificationToken.deleteMany();
    await prisma.session.deleteMany();
    await prisma.account.deleteMany();
    await prisma.user.deleteMany();

    // Restore data (in correct order due to foreign key constraints)
    console.log('📥 Restoring data...');
    
    // Restore users first (without relations)
    if (backupData.data.users && backupData.data.users.length > 0) {
      const usersToCreate = backupData.data.users.map(user => ({
        id: user.id,
        email: user.email,
        password: user.password,
        name: user.name,
        emailVerified: user.emailVerified,
        image: user.image,
        createdAt: new Date(user.createdAt),
        updatedAt: new Date(user.updatedAt)
      }));
      
      for (const user of usersToCreate) {
        await prisma.user.create({ data: user });
      }
      console.log(`👥 Restored ${usersToCreate.length} users`);
    }

    // Restore profiles
    if (backupData.data.profiles && backupData.data.profiles.length > 0) {
      for (const profile of backupData.data.profiles) {
        await prisma.profile.create({
          data: {
            id: profile.id,
            userId: profile.userId,
            bio: profile.bio,
            age: profile.age,
            location: profile.location,
            interests: profile.interests,
            photos: profile.photos,
            branch: profile.branch,
            rank: profile.rank,
            unit: profile.unit,
            yearsOfService: profile.yearsOfService,
            deploymentHistory: profile.deploymentHistory,
            isProfileCompleted: profile.isProfileCompleted,
            createdAt: new Date(profile.createdAt),
            updatedAt: new Date(profile.updatedAt)
          }
        });
      }
      console.log(`📋 Restored ${backupData.data.profiles.length} profiles`);
    }

    // Restore messages
    if (backupData.data.messages && backupData.data.messages.length > 0) {
      for (const message of backupData.data.messages) {
        await prisma.message.create({
          data: {
            id: message.id,
            content: message.content,
            senderId: message.senderId,
            receiverId: message.receiverId,
            isRead: message.isRead,
            createdAt: new Date(message.createdAt),
            updatedAt: new Date(message.updatedAt)
          }
        });
      }
      console.log(`💬 Restored ${backupData.data.messages.length} messages`);
    }

    // Restore matches
    if (backupData.data.matches && backupData.data.matches.length > 0) {
      for (const match of backupData.data.matches) {
        await prisma.match.create({
          data: {
            id: match.id,
            userId: match.userId,
            likedUserId: match.likedUserId,
            isMatch: match.isMatch,
            createdAt: new Date(match.createdAt),
            updatedAt: new Date(match.updatedAt)
          }
        });
      }
      console.log(`❤️ Restored ${backupData.data.matches.length} matches`);
    }

    // Restore posts
    if (backupData.data.posts && backupData.data.posts.length > 0) {
      for (const post of backupData.data.posts) {
        await prisma.post.create({
          data: {
            id: post.id,
            content: post.content,
            imageUrl: post.imageUrl,
            authorId: post.authorId,
            createdAt: new Date(post.createdAt),
            updatedAt: new Date(post.updatedAt)
          }
        });
      }
      console.log(`📝 Restored ${backupData.data.posts.length} posts`);
    }

    // Restore notifications
    if (backupData.data.notifications && backupData.data.notifications.length > 0) {
      for (const notification of backupData.data.notifications) {
        await prisma.notification.create({
          data: {
            id: notification.id,
            userId: notification.userId,
            type: notification.type,
            title: notification.title,
            message: notification.message,
            isRead: notification.isRead,
            createdAt: new Date(notification.createdAt),
            updatedAt: new Date(notification.updatedAt)
          }
        });
      }
      console.log(`🔔 Restored ${backupData.data.notifications.length} notifications`);
    }

    // Restore customer care
    if (backupData.data.customerCare && backupData.data.customerCare.length > 0) {
      for (const care of backupData.data.customerCare) {
        await prisma.customerCare.create({
          data: {
            id: care.id,
            userId: care.userId,
            subject: care.subject,
            message: care.message,
            status: care.status,
            response: care.response,
            createdAt: new Date(care.createdAt),
            updatedAt: new Date(care.updatedAt)
          }
        });
      }
      console.log(`🎧 Restored ${backupData.data.customerCare.length} customer care records`);
    }

    // Restore payments
    if (backupData.data.payments && backupData.data.payments.length > 0) {
      for (const payment of backupData.data.payments) {
        await prisma.payment.create({
          data: {
            id: payment.id,
            userId: payment.userId,
            amount: payment.amount,
            currency: payment.currency,
            status: payment.status,
            provider: payment.provider,
            reference: payment.reference,
            metadata: payment.metadata,
            createdAt: new Date(payment.createdAt),
            updatedAt: new Date(payment.updatedAt)
          }
        });
      }
      console.log(`💳 Restored ${backupData.data.payments.length} payments`);
    }

    console.log('✅ Database restore completed successfully!');
    
  } catch (error) {
    console.error('❌ Error restoring database:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Function to list available backups
async function listBackups() {
  const backupDir = path.join(__dirname, '..', 'backups');
  
  if (!fs.existsSync(backupDir)) {
    console.log('📁 No backups directory found');
    return [];
  }

  const files = fs.readdirSync(backupDir)
    .filter(file => file.startsWith('backup-') && file.endsWith('.json'))
    .map(file => {
      const filePath = path.join(backupDir, file);
      const stats = fs.statSync(filePath);
      return {
        file,
        path: filePath,
        size: (stats.size / (1024 * 1024)).toFixed(2) + ' MB',
        created: stats.birthtime.toISOString()
      };
    })
    .sort((a, b) => new Date(b.created) - new Date(a.created));

  return files;
}

// Run restore if called directly
if (require.main === module) {
  const backupFile = process.argv[2];
  
  if (!backupFile) {
    console.log('📋 Available backups:');
    listBackups().then(backups => {
      if (backups.length === 0) {
        console.log('   No backups found');
      } else {
        backups.forEach((backup, index) => {
          console.log(`   ${index + 1}. ${backup.file} (${backup.size}) - ${backup.created}`);
        });
      }
      console.log('\n💡 Usage: node restore-database.js <backup-file-path>');
      process.exit(0);
    });
  } else {
    restoreDatabase(backupFile)
      .then(() => {
        console.log('\n🎉 Restore completed successfully!');
        process.exit(0);
      })
      .catch((error) => {
        console.error('💥 Restore failed:', error);
        process.exit(1);
      });
  }
}

module.exports = { restoreDatabase, listBackups };