-- Admin list and dashboard filters use these columns frequently.
CREATE INDEX "Notice_dateCreated_idx" ON "Notice"("dateCreated");
CREATE INDEX "Notice_status_dateCreated_idx" ON "Notice"("status", "dateCreated");
CREATE INDEX "Notice_category_status_idx" ON "Notice"("category", "status");
CREATE INDEX "Notice_adminId_idx" ON "Notice"("adminId");
