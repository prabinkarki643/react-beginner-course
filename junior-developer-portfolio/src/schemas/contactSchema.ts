import { z } from "zod"

export const contactSchema = z.object({
  name: z.string().min(2, "Please enter your name."),
  email: z.string().email("Please enter a valid email address."),
  subject: z.string().optional(),
  message: z.string().min(10, "Your message should be at least 10 characters."),
})

// Derive the TypeScript type from the schema — no duplicate typing!
export type ContactFormValues = z.infer<typeof contactSchema>
