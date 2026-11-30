BEGIN;

CREATE TABLE "Team" (
  "id" TEXT PRIMARY KEY,
  "name" TEXT NOT NULL,
  "ownerId" TEXT NOT NULL REFERENCES "Admin"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "Team_ownerId_idx" ON "Team"("ownerId");

CREATE TABLE "TeamMember" (
  "teamId" TEXT NOT NULL REFERENCES "Team"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "adminId" TEXT NOT NULL REFERENCES "Admin"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY ("teamId", "adminId")
);
CREATE INDEX "TeamMember_adminId_idx" ON "TeamMember"("adminId");

ALTER TABLE "Notice" ADD COLUMN "teamId" TEXT REFERENCES "Team"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
CREATE INDEX "Notice_teamId_dateCreated_idx" ON "Notice"("teamId", "dateCreated");

CREATE TABLE "SavedNotice" (
  "readerId" TEXT NOT NULL,
  "noticeId" TEXT NOT NULL REFERENCES "Notice"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY ("readerId", "noticeId")
);
CREATE INDEX "SavedNotice_readerId_createdAt_idx" ON "SavedNotice"("readerId", "createdAt");
CREATE INDEX "SavedNotice_noticeId_idx" ON "SavedNotice"("noticeId");

COMMIT;
