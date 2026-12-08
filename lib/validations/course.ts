import { z } from "zod";

export const createCourseSchema = z.object({
  code: z.string().min(1, "Course code is required").toUpperCase(),
  title: z.string().min(1, "Course title is required"),
  description: z.string().optional(),
  credits: z.coerce.number().int().min(1, "Credits must be at least 1"),
  capacity: z.coerce.number().int().min(1, "Capacity must be at least 1"),
  isActive: z.boolean().default(true),
});

export const updateCourseSchema = createCourseSchema.partial();