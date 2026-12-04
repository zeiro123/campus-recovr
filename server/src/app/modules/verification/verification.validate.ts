import { z } from "zod";

const createVerificationSchema = z.object({
  body: z.object({
    regNumber: z
      .string()
      .min(5, "Enter your registration number.")
      .max(16, "That registration number is too long.")
      .regex(/^[A-Za-z0-9/\- ]+$/, "Use letters, digits and slashes only."),
    fullName: z
      .string()
      .min(3, "Enter the full name printed on your student ID.")
      .max(120),
    programme: z.string().max(120).optional(),
  }),
});

const reviewSchema = z.object({
  body: z.object({
    reason: z.string().max(300).optional(),
  }),
});

export const VerificationSchema = {
  createVerificationSchema,
  reviewSchema,
};
