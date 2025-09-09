-- AlterTable
ALTER TABLE "Lifestyle" ADD COLUMN "livingSituation" TEXT;
ALTER TABLE "Lifestyle" ADD COLUMN "socialHabits" TEXT;
ALTER TABLE "Lifestyle" ADD COLUMN "travelFrequency" TEXT;
ALTER TABLE "Lifestyle" ADD COLUMN "workSchedule" TEXT;

-- CreateTable
CREATE TABLE "Preference" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "profileId" TEXT NOT NULL,
    "ageRangeMin" INTEGER,
    "ageRangeMax" INTEGER,
    "maxDistance" INTEGER,
    "relationshipType" TEXT,
    "dealBreakers" TEXT,
    "preferredRank" TEXT,
    "preferredBranch" TEXT,
    "wantChildren" TEXT,
    "religion" TEXT,
    "politicalViews" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Preference_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "Profile" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "Preference_profileId_key" ON "Preference"("profileId");
