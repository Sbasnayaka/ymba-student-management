import { z } from "zod";

export const createEnrollmentSchema = z.object({
  studentId: z.string().uuid("Invalid student selected"),
  courseId: z.string().uuid("Invalid course selected"),
});