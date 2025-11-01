import { z } from 'zod';

// Legacy roles (mantidos para compatibilidade)
export const roleSchema = z.union([
  z.literal('GODADMIN'),
  z.literal('ADMIN'),
  z.literal('TRAINER'),
  z.literal('MEMBER'),
  z.literal('BILLING'),
]);

// New user roles for martial arts system
export const userRoleSchema = z.union([
  z.literal('OWNER'),
  z.literal('ADMIN'),
  z.literal('INSTRUCTOR'),
  z.literal('STUDENT'),
  z.literal('FINANCIAL'),
]);

export type Role = z.infer<typeof roleSchema>;
export type UserRole = z.infer<typeof userRoleSchema>;
