-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Profile" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "bio" TEXT,
    "age" INTEGER,
    "location" TEXT,
    "latitude" REAL,
    "longitude" REAL,
    "height" TEXT,
    "relationshipGoals" TEXT,
    "verified" BOOLEAN NOT NULL DEFAULT false,
    "isOnline" BOOLEAN NOT NULL DEFAULT false,
    "lastSeen" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "joinDate" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "profileCompleted" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Profile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_Profile" ("age", "bio", "createdAt", "height", "id", "isOnline", "joinDate", "lastSeen", "latitude", "location", "longitude", "relationshipGoals", "updatedAt", "userId", "verified") SELECT "age", "bio", "createdAt", "height", "id", "isOnline", "joinDate", "lastSeen", "latitude", "location", "longitude", "relationshipGoals", "updatedAt", "userId", "verified" FROM "Profile";
DROP TABLE "Profile";
ALTER TABLE "new_Profile" RENAME TO "Profile";
CREATE UNIQUE INDEX "Profile_userId_key" ON "Profile"("userId");
CREATE INDEX "Profile_userId_idx" ON "Profile"("userId");
CREATE INDEX "Profile_isOnline_idx" ON "Profile"("isOnline");
CREATE INDEX "Profile_verified_idx" ON "Profile"("verified");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
