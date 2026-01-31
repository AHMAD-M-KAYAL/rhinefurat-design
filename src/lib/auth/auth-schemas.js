import { z } from "zod";

const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters");

const phoneSchema = z
  .string()
  .regex(/^\+?\d{8,15}$/, "Phone number must be a valid international number");

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: passwordSchema,
});

export const registerSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: passwordSchema,
  phone_number: phoneSchema,
  role: z.enum(["company", "partner", "developer"], {
    errorMap: () => ({ message: "Role must be company, partner, or developer" }),
  }),
});

export const verifyOtpSchema = z.object({
  email: z.string().email("Enter a valid email"),
  otp: z.string().regex(/^\d{6}$/, "OTP must be 6 digits"),
});
