const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');

const prisma = new PrismaClient();

async function backupDatabase() {
  try {
    console.log('🔄 Starting database backup...');
    
    // Create backups directory if it doesn't exist
    const backupDir = path.join(__dirname, '..', 'backups');
    if (!fs.existsSync(backupDir)) {
      fs.mkdirSync(backupDir, { recursive: true });
    }

    // Generate timestamp for backup file
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupFile = path.join(backupDir, `backup-${timestamp}.json`);

    // Export all data from all tables
    const backup = {
      timestamp: new Date().toISOString(),
      data: {
        users: await prisma.user.findMany({
          include: {
            accounts: true,
            sessions: true,
            profile: true,
            sentMessages: true,
            conversations1: true,
            conversations2: true,
            sentLikes: true,
            receivedLikes: true,
            matches: true,
            matchedBy: true,
            passwordResetTokens: true,
            notifications: true,
            posts: true,
            postLikes: true,
            comments: true,
            stories: true,
            storyViews: true,
            createdGroups: true,
            groupMemberships: true,
            groupPosts: true,
            groupPostLikes: true,
            groupPostComments: true,
            subscription: true,
            customerCareSubmissions: true
          }
        }),
        accounts: await prisma.account.findMany(),
        sessions: await prisma.session.findMany(),
        verificationTokens: await prisma.verificationToken.findMany(),
        passwordResetTokens: await prisma.passwordResetToken.findMany(),
        emailVerifications: await prisma.emailVerification.findMany(),
        profiles: await prisma.profile.findMany(),
        militaryProfiles: await prisma.militaryProfile.findMany(),
        photos: await prisma.photo.findMany(),
        interests: await prisma.interest.findMany(),
        personalityTraits: await prisma.personalityTrait.findMany(),
        lifestyles: await prisma.lifestyle.findMany(),
        preferences: await prisma.preference.findMany(),
        conversations: await prisma.conversation.findMany(),
        messages: await prisma.message.findMany(),
        likes: await prisma.like.findMany(),
        matches: await prisma.match.findMany(),
        notifications: await prisma.notification.findMany(),
        posts: await prisma.post.findMany(),
        postLikes: await prisma.postLike.findMany(),
        customerCare: await prisma.customerCare.findMany(),
        subscriptions: await prisma.subscription.findMany(),
        stories: await prisma.story.findMany(),
        storyViews: await prisma.storyView.findMany(),
        comments: await prisma.comment.findMany(),
        militaryGroups: await prisma.militaryGroup.findMany(),
        groupMembers: await prisma.groupMember.findMany(),
        groupPosts: await prisma.groupPost.findMany(),
        groupPostLikes: await prisma.groupPostLike.findMany(),
        groupPostComments: await prisma.groupPostComment.findMany()
      }
    };

    // Write backup to file
    fs.writeFileSync(backupFile, JSON.stringify(backup, null, 2));

    // Get file size for reporting
    const stats = fs.statSync(backupFile);
    const fileSizeInMB = (stats.size / (1024 * 1024)).toFixed(2);

    console.log('✅ Database backup completed successfully!');
    console.log(`📁 Backup file: ${backupFile}`);
    console.log(`📊 File size: ${fileSizeInMB} MB`);
    console.log(`👥 Users backed up: ${backup.data.users.length}`);
    console.log(`📋 Profiles backed up: ${backup.data.profiles.length}`);
    console.log(`💬 Messages backed up: ${backup.data.messages.length}`);
    console.log(`❤️ Matches backed up: ${backup.data.matches.length}`);
    console.log(`👍 Likes backed up: ${backup.data.likes.length}`);
    console.log(`📝 Posts backed up: ${backup.data.posts.length}`);
    console.log(`🔔 Notifications backed up: ${backup.data.notifications.length}`);
    console.log(`🎧 Customer Care backed up: ${backup.data.customerCare.length}`);
    console.log(`💳 Subscriptions backed up: ${backup.data.subscriptions.length}`);

    return backupFile;
  } catch (error) {
    console.error('❌ Error creating backup:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run backup if called directly
if (require.main === module) {
  backupDatabase()
    .then((backupFile) => {
      console.log(`\n🎉 Backup completed: ${backupFile}`);
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 Backup failed:', error);
      process.exit(1);
    });
}

module.exports = { backupDatabase };