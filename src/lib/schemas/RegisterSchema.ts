import { z } from "zod";

export const registerSchema = z.object({
  name: z
    .string()
    .min(3, { message: "Username should be at least 3 characters" }),
  email: z.string().email(),
  password: z
    .string()
    .min(9, { message: "Password should be at least 9 characters" }),
});
export type RegisterSchema = z.infer<typeof registerSchema>;
