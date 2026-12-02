-- CreateEnum
CREATE TYPE "ReminderFrequency" AS ENUM ('ONCE', 'DAILY', 'WEEKLY', 'MONTHLY', 'YEARLY');

-- AlterEnum
ALTER TYPE "NotificationType" ADD VALUE 'GENERAL_REMINDER';

-- CreateTable
CREATE TABLE "GeneralReminderCategory" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" TEXT,
    "description" TEXT,
    "defaultNotificationDays" INTEGER NOT NULL DEFAULT 7,
    "defaultFrequency" "ReminderFrequency" NOT NULL DEFAULT 'ONCE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GeneralReminderCategory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GeneralReminder" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" TEXT,
    "link" TEXT,
    "username" TEXT,
    "passwordCipher" TEXT,
    "expiryDate" TIMESTAMP(3) NOT NULL,
    "notificationDays" INTEGER NOT NULL DEFAULT 7,
    "frequency" "ReminderFrequency" NOT NULL DEFAULT 'ONCE',
    "notes" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "lastNotifiedAt" TIMESTAMP(3),
    "categoryId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GeneralReminder_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PasswordVaultItem" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" TEXT,
    "link" TEXT,
    "username" TEXT NOT NULL,
    "passwordCipher" TEXT NOT NULL,
    "notes" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PasswordVaultItem_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "GeneralReminderCategory_name_key" ON "GeneralReminderCategory"("name");

-- CreateIndex
CREATE INDEX "GeneralReminder_categoryId_idx" ON "GeneralReminder"("categoryId");

-- CreateIndex
CREATE INDEX "GeneralReminder_expiryDate_idx" ON "GeneralReminder"("expiryDate");

-- CreateIndex
CREATE INDEX "GeneralReminder_isActive_idx" ON "GeneralReminder"("isActive");

-- CreateIndex
CREATE INDEX "PasswordVaultItem_type_idx" ON "PasswordVaultItem"("type");

-- CreateIndex
CREATE INDEX "PasswordVaultItem_isActive_idx" ON "PasswordVaultItem"("isActive");

-- AddForeignKey
ALTER TABLE "GeneralReminder" ADD CONSTRAINT "GeneralReminder_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "GeneralReminderCategory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
