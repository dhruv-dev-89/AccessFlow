/*
  Warnings:

  - You are about to drop the column `expiresAt` on the `AccessRequest` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "AccessRequest" DROP COLUMN "expiresAt";
