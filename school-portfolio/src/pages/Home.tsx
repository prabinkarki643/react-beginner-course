import { Link } from "react-router-dom"
import { ArrowRight } from "lucide-react"
import { features, hero, stats } from "@/data/home"
import { programs } from "@/data/academics"
import { buttonVariants } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { SectionHeading } from "@/components/shared/section-heading"

export function Home() {
  return (
    <>
      {/* Hero */}
      <section className="border-b bg-gradient-to-b from-muted/50 to-background">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:py-24 lg:grid-cols-2">
          <div className="flex flex-col gap-6">
            <span className="w-fit rounded-full bg-brand/10 px-3 py-1 text-sm font-medium text-brand">
              {hero.eyebrow}
            </span>
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
              {hero.title} <span className="text-primary">{hero.titleAccent}</span>
            </h1>
            <p className="max-w-prose text-lg text-muted-foreground">{hero.subtitle}</p>
            <div className="flex flex-wrap gap-3">
              <Link to={hero.primaryCta.href} className={buttonVariants({ size: "lg" })}>
                {hero.primaryCta.label}
              </Link>
              <Link
                to={hero.secondaryCta.href}
                className={buttonVariants({ size: "lg", variant: "outline" })}
              >
                {hero.secondaryCta.label}
              </Link>
            </div>
          </div>
          <img
            src={hero.image}
            alt="Students on the Sunrise campus"
            className="aspect-[4/3] w-full rounded-2xl object-cover shadow-lg"
          />
        </div>
      </section>

      {/* Stats */}
      <section className="border-b">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 py-12 lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="flex flex-col items-center gap-1 text-center">
              <s.icon className="mb-1 size-7 text-brand" />
              <div className="text-3xl font-bold">{s.value}</div>
              <div className="text-sm text-muted-foreground">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Why choose us */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:py-20">
        <SectionHeading
          eyebrow="Why Sunrise"
          title="Everything your child needs to thrive"
          description="A rounded education that develops the mind, the body and the heart."
          align="center"
        />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <Card key={f.title}>
              <CardHeader>
                <div className="mb-2 grid size-11 place-items-center rounded-lg bg-brand/10 text-brand">
                  <f.icon className="size-6" />
                </div>
                <CardTitle>{f.title}</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">{f.description}</CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Featured programs */}
      <section className="border-t bg-muted/30">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:py-20">
          <SectionHeading
            eyebrow="Academics"
            title="Programs for every stage"
            description="From the first day of nursery to graduation — a clear path that grows with your child."
          />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {programs.slice(0, 3).map((p) => (
              <Card key={p.title}>
                <img src={p.image} alt={p.title} className="h-40 w-full object-cover" />
                <CardHeader>
                  <Badge variant="secondary" className="w-fit">{p.level}</Badge>
                  <CardTitle className="mt-1">{p.title}</CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">{p.description}</CardContent>
              </Card>
            ))}
          </div>
          <div className="mt-8">
            <Link to="/academics" className={buttonVariants({ variant: "outline" })}>
              View all programs <ArrowRight className="ml-1.5 size-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="rounded-2xl bg-primary px-6 py-12 text-center text-primary-foreground sm:px-12">
          <h2 className="text-2xl font-bold sm:text-3xl">Ready to join the Sunrise family?</h2>
          <p className="mx-auto mt-3 max-w-xl text-primary-foreground/80">
            Admissions for the 2025 session are now open. Book a campus visit or apply online today.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to="/contact" className={buttonVariants({ size: "lg", variant: "secondary" })}>
              Apply now
            </Link>
            <Link
              to="/about"
              className={buttonVariants({
                size: "lg",
                variant: "outline",
                className:
                  "border-primary-foreground/30 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground",
              })}
            >
              Learn about us
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
