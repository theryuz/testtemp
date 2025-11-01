import { z } from 'zod';

export const attendanceSchema = z.object({
  __typename: z.literal('Attendance').default('Attendance'),
  id: z.string(),
  studentId: z.string().optional(),
  instructorId: z.string().optional(),
  classId: z.string().optional(),
});

export type Attendance = z.infer<typeof attendanceSchema>;