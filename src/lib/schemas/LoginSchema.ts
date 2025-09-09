import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email({ message: "Please enter a valid email address" }),
  password: z
    .string()
    .min(9, { message: "Password should be at least 9 characters" }),
});
export type LoginSchema = z.infer<typeof loginSchema>;
