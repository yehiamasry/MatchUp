import { z } from 'zod';

export const eventRequestSchema = z.object({
  title: z.string().min(3),
  description: z.string().min(10),
  city: z.string().min(2),
  venue: z.string().min(2),
  address: z.string().min(3),
  mapLink: z.string().url().optional().or(z.literal('')),
  startAt: z.string(),
  endAt: z.string(),
  ushersNeeded: z.number().int().nonnegative(),
  teamLeadersNeeded: z.number().int().nonnegative(),
  genderPreference: z.enum(['ANY', 'MALE', 'FEMALE']).default('ANY'),
  dressCode: z.string().optional(),
  languages: z.string().optional(),
  skillsTags: z.array(z.string()).default([]),
  budgetMin: z.number().optional(),
  budgetMax: z.number().optional(),
  contactName: z.string().optional(),
  contactPhone: z.string().optional(),
  contactEmail: z.string().email().optional(),
});

export const submitRequirements = z.object({
  contactName: z.string().min(2),
  contactPhone: z.string().min(5),
  contactEmail: z.string().email(),
});

export const rejectionSchema = z.object({
  reason: z.string().min(3),
});
