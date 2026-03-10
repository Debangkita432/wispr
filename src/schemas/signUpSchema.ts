import { z } from "zod";

export const userNameValidation = z
  .string()
  .min(2, "username must be at least 2 characters long")
  .max(20, "username must be 20 characters long")
  .regex(/^[a-zA-Z0-9_]+$/, "username must not contain special characters");

export const signUpSchema = z.object({
  username: userNameValidation,
  email: z.string().email("please enter a valid email"),
  password: z.string().min(6, "password must at least 6 characters"),
});
