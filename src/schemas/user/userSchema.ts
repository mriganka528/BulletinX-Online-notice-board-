import { z } from "zod";

export const userSchema = z.object({
  name: z.string().trim().min(3, "Enter at least 3 characters for your name.").max(100),
  email: z.string().trim().toLowerCase().email("Enter a valid email address.").max(254),
  feedback: z.string().trim().max(1000).default(""),
});
