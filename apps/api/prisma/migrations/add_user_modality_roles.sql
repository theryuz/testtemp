-- Migration: Add User Modality Roles
-- This migration adds support for contextual roles based on modality and institution

-- Create UserModalityRole table for contextual roles
CREATE TABLE "user_modality_roles" (
  "id" TEXT NOT NULL,
  "user_id" TEXT NOT NULL,
  "institution_id" TEXT NOT NULL,
  "modality_id" TEXT NOT NULL,
  "role" TEXT NOT NULL,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,

  CONSTRAINT "user_modality_roles_pkey" PRIMARY KEY ("id")
);

-- Create unique constraint to prevent duplicate role assignments
CREATE UNIQUE INDEX "user_modality_roles_user_id_institution_id_modality_id_key" ON "user_modality_roles"("user_id", "institution_id", "modality_id");

-- Add foreign key constraints
ALTER TABLE "user_modality_roles" ADD CONSTRAINT "user_modality_roles_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "user_modality_roles" ADD CONSTRAINT "user_modality_roles_institution_id_fkey" FOREIGN KEY ("institution_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "user_modality_roles" ADD CONSTRAINT "user_modality_roles_modality_id_fkey" FOREIGN KEY ("modality_id") REFERENCES "modalities"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Create indexes for better query performance
CREATE INDEX "user_modality_roles_user_id_idx" ON "user_modality_roles"("user_id");
CREATE INDEX "user_modality_roles_institution_id_idx" ON "user_modality_roles"("institution_id");
CREATE INDEX "user_modality_roles_modality_id_idx" ON "user_modality_roles"("modality_id");

-- Grant permissions to anon and authenticated roles
GRANT SELECT, INSERT, UPDATE, DELETE ON "user_modality_roles" TO authenticated;
GRANT SELECT ON "user_modality_roles" TO anon;