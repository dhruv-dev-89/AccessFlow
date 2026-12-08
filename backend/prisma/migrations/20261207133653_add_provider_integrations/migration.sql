/*
  Warnings:

  - A unique constraint covering the columns `[integrationId,externalId]` on the table `Resource` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "Resource" ADD COLUMN     "externalId" TEXT,
ADD COLUMN     "externalUrl" TEXT,
ADD COLUMN     "integrationId" INTEGER,
ADD COLUMN     "metadata" JSONB,
ADD COLUMN     "provider" TEXT NOT NULL DEFAULT 'MANUAL',
ADD COLUMN     "resourceType" TEXT;

-- CreateTable
CREATE TABLE "Integration" (
    "id" SERIAL NOT NULL,
    "provider" TEXT NOT NULL,
    "externalAccountId" TEXT NOT NULL,
    "accountLogin" TEXT NOT NULL,
    "accountType" TEXT,
    "installationId" TEXT,
    "organizationId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Integration_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Integration_installationId_key" ON "Integration"("installationId");

-- CreateIndex
CREATE UNIQUE INDEX "Integration_organizationId_provider_externalAccountId_key" ON "Integration"("organizationId", "provider", "externalAccountId");

-- CreateIndex
CREATE INDEX "Resource_organizationId_provider_idx" ON "Resource"("organizationId", "provider");

-- CreateIndex
CREATE UNIQUE INDEX "Resource_integrationId_externalId_key" ON "Resource"("integrationId", "externalId");

-- AddForeignKey
ALTER TABLE "Resource" ADD CONSTRAINT "Resource_integrationId_fkey" FOREIGN KEY ("integrationId") REFERENCES "Integration"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Integration" ADD CONSTRAINT "Integration_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
