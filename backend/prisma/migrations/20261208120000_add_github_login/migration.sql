ALTER TABLE "User" ADD COLUMN "githubLogin" TEXT;
CREATE UNIQUE INDEX "User_githubLogin_key" ON "User"("githubLogin");
ALTER TABLE "AccessGrant" ADD COLUMN "githubLoginAtGrant" TEXT;
ALTER TABLE "Integration" ADD COLUMN "status" TEXT NOT NULL DEFAULT 'ACTIVE';
