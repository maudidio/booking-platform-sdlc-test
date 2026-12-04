import { z } from "zod";

export const profileSchema = z.object({
  fullname: z
    .string()
    .trim()
    .min(3, { message: "Fullname must contains at least 3 characters" })
    .max(64, { message: "Fullname cannot exceed 64 characters" }),

  nationality: z.string(),
  phone: z
    .string()
    .regex(
      /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/,
      "Invalid phone number."
    ),
  email: z.string().email("invalid email format."),
});

export const signInSchema = z.object({
  email: z.string().email("invalid email format."),
  password: z.string().min(1, "the password is required.").max(64),
});

export const bookingSchema = z.object({
  guests_count: z.number({ message: "guests number is invalid" }).gt(0),
  start_date: z
    .string({ message: "date is invalid" })
    .date({ message: "date is invalid" }),
  end_date: z
    .string({ message: "date is invalid" })
    .date({ message: "date is invalid" }),
});

export const reservationSchema = z.object({
  fullname: z
    .string()
    .trim()
    .min(3, { message: "Fullname must contains at least 3 characters" })
    .max(64, { message: "Fullname cannot exceed 64 characters" }),
  nationality: z.string({ message: "Nationality is required" }),
  phone: z
    .string()
    .regex(
      /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/,
      "Invalid phone number."
    ),
  email: z.string().email("invalid email format."),
  nationalID: z
    .string()
    .regex(/^[a-zA-Z0-9]{6,12}$/, "Invalid national ID format"),
  message: z
    .string()
    .max(255, { message: "Message cannot exceed 255 characters" })
    .optional(),
});

export const signupSchema = z
  .object({
    fullname: z
      .string({ required_error: "Required" })
      .min(3, { message: "Name must be at least 3 characters" })
      .max(64, "Name cannot exceed 64 charcters"),
    email: z.string().email(),
    password: z.string(6).min(6, { message: "Password is required" }),
    confirm_password: z
      .string()
      .min(6, { message: "Password confirmation is required" }),
  })
  .refine((data) => data.password === data.confirm_password, {
    message: "Password doesn't match confirmation",
    path: ["confirm_password"],
  });

export const reviewSchema = z.object({
  name: z
    .string({ required_error: "Name is required" })
    .trim()
    .min(1, { message: "Name is required" })
    .max(64, { message: "Name cannot exceed 64 characters" }),
  phone: z.preprocess(
    (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
    z
      .string()
      .trim()
      .regex(/^\+?[0-9]{1,4}?[-.\s]?(\(?\d{1,3}?\)?[-.\s]?){1,4}\d{1,4}$/, {
        message: "Invalid phone number",
      })
      .optional()
  ),
  message: z
    .string({ required_error: "Message is required" })
    .trim()
    .min(1, { message: "Message is required" })
    .max(500, { message: "Message cannot exceed 500 characters" }),
  rating: z.coerce
    .number({ invalid_type_error: "Rating must be between 1 and 5" })
    .int({ message: "Rating must be between 1 and 5" })
    .min(1, { message: "Rating must be between 1 and 5" })
    .max(5, { message: "Rating must be between 1 and 5" }),
});

export const contactSchema = z.object({
  fullname: z
    .string({ required_error: "Fullname is required" })
    .min(3, { message: "Name must be at least 3 characters" })
    .max(64, "Name cannot exceed 64 charcters"),
  email: z.string().email(),
  phone: z
    .string()
    .regex(/^\+?[0-9]{1,4}?[-.\s]?(\(?\d{1,3}?\)?[-.\s]?){1,4}\d{1,4}$/, {
      message: "Invalid phone number",
    }),
  message: z
    .string()
    .min(20, { message: "Message must contain at least 20 characters" })
    .max(500, { message: "Message cannot exceed 500 characters" }),
});
