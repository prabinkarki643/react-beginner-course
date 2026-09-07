import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "sonner"
import { Clock, Mail, MapPin, Phone } from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { PageHeader } from "@/components/shared/page-header"
import { contactSchema, type ContactFormValues } from "@/schemas/contactSchema"
import { siteConfig } from "@/data/site"
import { buildGmailComposeUrl, buildMailtoUrl } from "@/lib/mailto"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Card, CardContent } from "@/components/ui/card"

function InfoRow({
  icon: Icon,
  label,
  value,
  href,
}: {
  icon: LucideIcon
  label: string
  value: string
  href?: string
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="grid size-10 shrink-0 place-items-center rounded-lg bg-brand/10 text-brand">
        <Icon className="size-5" />
      </div>
      <div>
        <p className="text-sm font-medium">{label}</p>
        {href ? (
          <a href={href} className="text-sm text-muted-foreground hover:text-foreground">
            {value}
          </a>
        ) : (
          <p className="text-sm text-muted-foreground">{value}</p>
        )}
      </div>
    </div>
  )
}

export function Contact() {
  const form = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", phone: "", subject: "", message: "" },
  })

  function onSubmit(values: ContactFormValues) {
    const subject = values.subject?.trim() || `Enquiry from ${values.name}`
    const body = [
      values.message,
      "",
      `— ${values.name}`,
      `Email: ${values.email}`,
      values.phone ? `Phone: ${values.phone}` : "",
    ]
      .filter(Boolean)
      .join("\n")

    const url = buildGmailComposeUrl({ to: siteConfig.email, subject, body })
    const opened = window.open(url, "_blank", "noopener,noreferrer")
    if (!opened) {
      window.location.assign(buildMailtoUrl({ to: siteConfig.email, subject, body }))
    }

    toast.success("Opening your email client…")
    form.reset()
  }

  return (
    <>
      <PageHeader
        title="Get in touch"
        subtitle="Have a question about admissions or want to visit our campus? We'd love to hear from you."
      />

      <section className="mx-auto max-w-6xl px-4 py-16 sm:py-20">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr]">
          {/* Form */}
          <Card>
            <CardContent className="p-6 sm:p-8">
              <h2 className="mb-6 text-xl font-semibold">Send us a message</h2>
              <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
                <div className="grid gap-4 sm:grid-cols-2">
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
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Controller
                    name="phone"
                    control={form.control}
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor="phone">Phone (optional)</FieldLabel>
                        <Input {...field} id="phone" placeholder="+977 …" aria-invalid={fieldState.invalid} />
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
                        <Input {...field} id="subject" placeholder="Admissions enquiry" aria-invalid={fieldState.invalid} />
                        {fieldState.error && <FieldError errors={[fieldState.error]} />}
                      </Field>
                    )}
                  />
                </div>
                <Controller
                  name="message"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor="message">Message</FieldLabel>
                      <Textarea {...field} id="message" rows={5} placeholder="How can we help?" aria-invalid={fieldState.invalid} />
                      {fieldState.error && <FieldError errors={[fieldState.error]} />}
                    </Field>
                  )}
                />
                <Button type="submit" disabled={form.formState.isSubmitting}>
                  {form.formState.isSubmitting ? "Sending…" : "Send message"}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Info + map */}
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-4">
              <InfoRow icon={MapPin} label="Visit us" value={siteConfig.address} />
              <InfoRow icon={Phone} label="Call us" value={siteConfig.phone} href={`tel:${siteConfig.phone}`} />
              <InfoRow icon={Mail} label="Email us" value={siteConfig.email} href={`mailto:${siteConfig.email}`} />
              <InfoRow icon={Clock} label="Office hours" value="Sun – Fri, 9:00 – 16:00" />
            </div>
            <div className="overflow-hidden rounded-xl border">
              <iframe
                title="School location on Google Maps"
                src={siteConfig.mapEmbedUrl}
                className="h-64 w-full"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
