import { z } from 'zod';

export const attendanceSubject = z.tuple([
  z.union([
    z.literal('manage'),
    z.literal('get'),
    z.literal('create'),
    z.literal('update'),
    z.literal('delete'),
  ]),
  z.union([
    z.literal('Attendance'),
    z.object({
      __typename: z.literal('Attendance'),
      studentId: z.string().optional(),
      instructorId: z.string().optional(),
      classId: z.string().optional(),
    }),
  ]),
]);

export const evaluationSubject = z.tuple([
  z.union([
    z.literal('manage'),
    z.literal('get'),
    z.literal('create'),
    z.literal('update'),
    z.literal('delete'),
  ]),
  z.union([
    z.literal('Evaluation'),
    z.object({
      __typename: z.literal('Evaluation'),
      studentId: z.string().optional(),
      instructorId: z.string().optional(),
      classId: z.string().optional(),
    }),
  ]),
]);

export const financialSubject = z.tuple([
  z.union([
    z.literal('manage'),
    z.literal('get'),
    z.literal('create'),
    z.literal('update'),
    z.literal('delete'),
  ]),
  z.union([
    z.literal('Financial'),
    z.object({
      __typename: z.literal('Financial'),
      organizationId: z.string().optional(),
    }),
  ]),
]);

export const educationalModuleSubject = z.tuple([
  z.union([
    z.literal('manage'),
    z.literal('get'),
    z.literal('create'),
    z.literal('update'),
    z.literal('delete'),
  ]),
  z.union([
    z.literal('EducationalModule'),
    z.object({
      __typename: z.literal('EducationalModule'),
      modalityId: z.string().optional(),
    }),
  ]),
]);

export const subscriptionSubject = z.tuple([
  z.union([
    z.literal('manage'),
    z.literal('get'),
    z.literal('create'),
    z.literal('update'),
    z.literal('delete'),
  ]),
  z.union([
    z.literal('Subscription'),
    z.object({
      __typename: z.literal('Subscription'),
      userId: z.string().optional(),
    }),
  ]),
]);