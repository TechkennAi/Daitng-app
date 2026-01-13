# Database Backup System

This project includes a comprehensive database backup and restore system to prevent data loss during development and migrations.

## 🚀 Quick Start

### Create a Backup
```bash
npm run backup
```

### Restore from Backup
```bash
npm run restore <backup-file-path>
```

### List Available Backups
```bash
npm run restore
```

## 📋 Available Commands

| Command | Description |
|---------|-------------|
| `npm run backup` | Create a manual backup of the current database |
| `npm run restore` | List available backups or restore from a specific backup |
| `npm run auto-backup` | Run automated backup with cleanup |
| `npm run backup:schedule` | Show instructions for scheduling daily backups |
| `npm run backup:cleanup` | Clean up old backups (keeps last 30 days) |

## 📁 Backup Structure

Backups are stored in the `backups/` directory with the following structure:

```
backups/
├── backup-2025-09-23T14-42-54-533Z.json
├── backup-2025-09-24T02-00-00-000Z.json
└── backup-errors.log
```

### Backup File Format
Each backup file contains:
- **Timestamp**: When the backup was created
- **Complete Data**: All tables and relationships
- **Metadata**: File size, record counts, etc.

## 🔄 Automated Backups

### Setting Up Daily Backups (Windows)

1. **Using Task Scheduler (Recommended)**:
   ```bash
   npm run backup:schedule
   ```
   This will show you instructions to set up automated daily backups.

2. **Manual PowerShell Command**:
   ```powershell
   schtasks /create /tn "DatingApp-DatabaseBackup" /tr "node \"C:\path\to\your\project\scripts\auto-backup.js\"" /sc daily /st 02:00 /f
   ```

### Backup Retention
- Automated backups keep the last **30 days** by default
- You can customize retention with: `npm run backup:cleanup 7` (keeps 7 days)

## 📊 What Gets Backed Up

The backup system captures all data from these tables:
- ✅ Users and Profiles
- ✅ Messages and Conversations
- ✅ Matches and Likes
- ✅ Posts and Comments
- ✅ Notifications
- ✅ Customer Care Records
- ✅ Subscriptions
- ✅ Military Groups and Posts
- ✅ Stories and Views
- ✅ Authentication Data (Accounts, Sessions)
- ✅ All Relationships and Foreign Keys

## 🛡️ Safety Features

### Before Restore
- ⚠️ **Warning**: Restore operations clear all existing data
- 📋 Shows backup timestamp and contents before proceeding
- 🔍 Validates backup file format

### During Backup
- 🔄 Real-time progress indicators
- 📊 File size and record count reporting
- ❌ Error logging for troubleshooting

### After Operations
- ✅ Success confirmation with details
- 📁 Backup file location
- 📈 Statistics (users, messages, etc.)

## 🚨 Emergency Recovery

If you lose data due to a migration or other issue:

1. **List available backups**:
   ```bash
   npm run restore
   ```

2. **Choose the most recent backup**:
   ```bash
   npm run restore backups/backup-2025-09-23T14-42-54-533Z.json
   ```

3. **Verify data restoration**:
   ```bash
   node check-users.js
   ```

## 🔧 Troubleshooting

### Common Issues

**"No backups found"**
- Run `npm run backup` to create your first backup

**"Backup file not found"**
- Check the file path is correct
- Use `npm run restore` to list available backups

**"Foreign key constraint errors"**
- The restore script handles dependencies automatically
- If issues persist, check the backup file integrity

### Error Logs
Check `backups/backup-errors.log` for detailed error information.

## 📝 Best Practices

1. **Before Major Changes**:
   ```bash
   npm run backup
   ```

2. **Before Database Migrations**:
   ```bash
   npm run backup
   npx prisma migrate reset --force
   ```

3. **Regular Maintenance**:
   ```bash
   npm run backup:cleanup  # Clean old backups
   ```

4. **Production Deployments**:
   - Always backup before deploying
   - Test restore process in staging
   - Keep multiple backup copies

## 🔐 Security Notes

- Backup files contain sensitive user data
- Store backups securely
- Don't commit backup files to version control
- Consider encryption for production backups

## 📞 Support

If you encounter issues with the backup system:
1. Check the error logs in `backups/backup-errors.log`
2. Verify your database connection
3. Ensure sufficient disk space for backups
4. Contact the development team for assistance

---

**Remember**: Regular backups are your safety net. Don't skip them! 🛡️