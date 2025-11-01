-- CreateEnum
CREATE TYPE "public"."OrganizationStatus" AS ENUM ('ACTIVE', 'INACTIVE');

-- AlterTable
ALTER TABLE "public"."organizations" ADD COLUMN     "status" "public"."OrganizationStatus" NOT NULL DEFAULT 'ACTIVE';
