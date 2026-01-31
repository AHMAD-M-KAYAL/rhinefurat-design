import { z } from "zod";

const requiredMessage = "auth.validation.required";

const passwordSchema = z
  .string({ required_error: requiredMessage })
  .min(8, "auth.validation.passwordMin");

const phoneSchema = z
  .string({ required_error: requiredMessage })
  .min(1, requiredMessage);

const countryNameSchema = z
  .string({ required_error: requiredMessage })
  .min(1, requiredMessage);

const emailSchema = z
  .string({ required_error: requiredMessage })
  .email("auth.validation.emailInvalid");

export const loginSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
});

export const registerSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
  phone_number: phoneSchema,
  country_name: countryNameSchema,
  role: z.enum(["company", "partner", "developer"], {
    errorMap: () => ({ message: "auth.validation.roleInvalid" }),
  }),
});

export const verifyOtpSchema = z.object({
  email: emailSchema,
  otp: z.string({ required_error: requiredMessage }).regex(/^\d{6}$/, "auth.validation.otpInvalid"),
});
