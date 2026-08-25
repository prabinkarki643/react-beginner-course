import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "sonner"
import { contactSchema, type ContactFormValues } from "@/schemas/contactSchema"
import { siteConfig } from "@/data/site"
import { buildGmailComposeUrl, buildMailtoUrl } from "@/lib/mailto"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"

export function Contact() {
  const form = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", subject: "", message: "" },
  })

  function onSubmit(values: ContactFormValues) {
    // No backend here: we open the user's email client with the message pre-filled.
    const subject = values.subject?.trim() || `Portfolio message from ${values.name}`
    const body = `${values.message}\n\n— ${values.name} (${values.email})`

    const url = buildGmailComposeUrl({ to: siteConfig.email, subject, body })
    const opened = window.open(url, "_blank", "noopener,noreferrer")
    if (!opened) {
      // Pop-up blocked? Fall back to the plain mailto: link.
      window.location.assign(buildMailtoUrl({ to: siteConfig.email, subject, body }))
    }

    toast.success("Opening your email client…")
    form.reset()
  }

  return (
    <section id="contact" className="mx-auto max-w-2xl px-4 py-20">
      <h2 className="mb-6 text-2xl font-semibold">Get in touch</h2>

      <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
        <Controller
          name="name"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="name">Name</FieldLabel>
              <Input {...field} id="name" placeholder="Your name" aria-invalid={fieldState.invalid} />
              {fieldState.error && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          name="email"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="email">Email</FieldLabel>
              <Input {...field} id="email" type="email" placeholder="you@example.com" aria-invalid={fieldState.invalid} />
              {fieldState.error && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          name="subject"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="subject">Subject (optional)</FieldLabel>
              <Input {...field} id="subject" placeholder="Let's work together" aria-invalid={fieldState.invalid} />
              {fieldState.error && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          name="message"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="message">Message</FieldLabel>
              <Textarea {...field} id="message" rows={5} placeholder="Say hello…" aria-invalid={fieldState.invalid} />
              {fieldState.error && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Button type="submit" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting ? "Sending…" : "Send message"}
        </Button>
      </form>
    </section>
  )
}
