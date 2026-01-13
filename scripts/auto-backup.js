const { backupDatabase } = require('./backup-database');
const fs = require('fs');
const path = require('path');

async function autoBackup() {
  try {
    console.log('🤖 Starting automated backup...');
    
    // Create backup
    const backupFile = await backupDatabase();
    
    // Clean up old backups (keep last 30 days)
    await cleanupOldBackups();
    
    console.log('✅ Automated backup completed successfully!');
    return backupFile;
    
  } catch (error) {
    console.error('❌ Automated backup failed:', error);
    
    // Log error to file for monitoring
    const errorLog = path.join(__dirname, '..', 'backups', 'backup-errors.log');
    const errorEntry = `${new Date().toISOString()} - ${error.message}\n`;
    fs.appendFileSync(errorLog, errorEntry);
    
    throw error;
  }
}

async function cleanupOldBackups(daysToKeep = 30) {
  try {
    const backupDir = path.join(__dirname, '..', 'backups');
    
    if (!fs.existsSync(backupDir)) {
      return;
    }

    const files = fs.readdirSync(backupDir)
      .filter(file => file.startsWith('backup-') && file.endsWith('.json'));

    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);

    let deletedCount = 0;
    
    for (const file of files) {
      const filePath = path.join(backupDir, file);
      const stats = fs.statSync(filePath);
      
      if (stats.birthtime < cutoffDate) {
        fs.unlinkSync(filePath);
        deletedCount++;
        console.log(`🗑️  Deleted old backup: ${file}`);
      }
    }

    if (deletedCount > 0) {
      console.log(`🧹 Cleaned up ${deletedCount} old backup(s)`);
    }
    
  } catch (error) {
    console.error('⚠️  Error cleaning up old backups:', error);
  }
}

// Function to create a backup schedule (for Windows Task Scheduler)
function createWindowsSchedule() {
  const scriptPath = path.resolve(__filename);
  const taskName = 'DatingApp-DatabaseBackup';
  
  console.log('📅 To schedule daily backups on Windows:');
  console.log('1. Open Task Scheduler (taskschd.msc)');
  console.log('2. Create Basic Task...');
  console.log(`3. Name: ${taskName}`);
  console.log('4. Trigger: Daily at 2:00 AM');
  console.log('5. Action: Start a program');
  console.log('6. Program: node');
  console.log(`7. Arguments: "${scriptPath}"`);
  console.log(`8. Start in: "${path.dirname(scriptPath)}"`);
  console.log('\nOr run this PowerShell command as Administrator:');
  
  const powershellCommand = `schtasks /create /tn "${taskName}" /tr "node \\"${scriptPath}\\"" /sc daily /st 02:00 /f`;
  console.log(`\n${powershellCommand}\n`);
}

// Run if called directly
if (require.main === module) {
  const command = process.argv[2];
  
  if (command === 'schedule') {
    createWindowsSchedule();
    process.exit(0);
  } else if (command === 'cleanup') {
    const days = parseInt(process.argv[3]) || 30;
    cleanupOldBackups(days)
      .then(() => {
        console.log('🧹 Cleanup completed');
        process.exit(0);
      })
      .catch((error) => {
        console.error('💥 Cleanup failed:', error);
        process.exit(1);
      });
  } else {
    autoBackup()
      .then((backupFile) => {
        console.log(`\n🎉 Automated backup completed: ${backupFile}`);
        process.exit(0);
      })
      .catch((error) => {
        console.error('💥 Automated backup failed:', error);
        process.exit(1);
      });
  }
}

module.exports = { autoBackup, cleanupOldBackups };