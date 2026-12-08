ALTER TABLE "AccessRequest" ADD COLUMN "approverId" INTEGER;
ALTER TABLE "AccessRequest" ADD CONSTRAINT "AccessRequest_approverId_fkey"
    FOREIGN KEY ("approverId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
CREATE INDEX "AccessRequest_approverId_status_idx" ON "AccessRequest"("approverId", "status");

UPDATE "AccessRequest" AS request
SET "approverId" = (
    SELECT approver.id
    FROM "User" AS requester
    JOIN "Resource" AS resource ON resource.id = request."resourceId"
    JOIN "User" AS approver ON approver."organizationId" = resource."organizationId"
    WHERE requester.id = request."requestedById"
      AND approver.role = 'APPROVER'
      AND approver."isActive" = TRUE
    ORDER BY approver."createdAt", approver.id
    LIMIT 1
)
WHERE request."approverId" IS NULL;
