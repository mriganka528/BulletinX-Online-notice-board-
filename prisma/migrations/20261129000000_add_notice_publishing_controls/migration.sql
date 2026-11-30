ALTER TABLE "Notice"
    ADD COLUMN "pinned" BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN "publishAt" TIMESTAMP(3),
    ADD COLUMN "expiresAt" TIMESTAMP(3),
    ADD COLUMN "eventAt" TIMESTAMP(3);

UPDATE "Notice" SET "publishAt" = "dateCreated" WHERE "status" = 'ACTIVE';

CREATE INDEX "Notice_status_publishAt_idx" ON "Notice"("status", "publishAt");
