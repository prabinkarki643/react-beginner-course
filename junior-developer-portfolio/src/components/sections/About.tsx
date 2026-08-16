import { profile } from "@/data/profile"

interface SectionHeadingProps {
  eyebrow: string
  title: string
}

function SectionHeading({ eyebrow, title }: SectionHeadingProps) {
  return (
    <div className="mb-8">
      <p className="text-sm font-medium uppercase tracking-wide text-brand">{eyebrow}</p>
      <h2 className="mt-1 text-3xl font-bold tracking-tight">{title}</h2>
    </div>
  )
}

export function About() {
  return (
    <section id="about" className="mx-auto max-w-6xl px-4 py-20">
      <SectionHeading eyebrow="About" title="A bit about me" />

      <div className="grid gap-10 md:grid-cols-2">
        <div className="flex flex-col gap-4 text-muted-foreground">
          {profile.aboutParagraphs.map((paragraph) => (
            <p key={paragraph} className="max-w-prose leading-relaxed">
              {paragraph}
            </p>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-4">
          {profile.quickFacts.map((fact) => (
            <div key={fact.label} className="rounded-xl border p-4">
              <fact.icon className="mb-2 size-5 text-brand" />
              <p className="text-sm text-muted-foreground">{fact.label}</p>
              <p className="font-medium">{fact.value}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
