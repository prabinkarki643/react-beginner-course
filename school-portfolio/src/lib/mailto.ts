interface MailParts {
  to: string
  subject: string
  body: string
}

// Opens Gmail's web compose window with the fields pre-filled.
export function buildGmailComposeUrl({ to, subject, body }: MailParts): string {
  const params = new URLSearchParams({
    view: "cm",
    fs: "1",
    to,
    su: subject,
    body,
  })
  return `https://mail.google.com/mail/?${params.toString()}`
}

// Standard mailto: link — opens the user's default email app.
export function buildMailtoUrl({ to, subject, body }: MailParts): string {
  const query = new URLSearchParams({ subject, body }).toString()
  return `mailto:${to}?${query}`
}
