import { Eye, Target } from "lucide-react"
import { PageHeader } from "@/components/shared/page-header"
import { SectionHeading } from "@/components/shared/section-heading"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { mission, principal, story, storyImage, values, vision } from "@/data/about"

export function About() {
  return (
    <>
      <PageHeader
        title="About our school"
        subtitle="Two decades of nurturing curious minds and kind hearts in the heart of Kathmandu."
      />

      {/* Our story */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:py-20">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <img
            src={storyImage}
            alt="Students learning together"
            className="aspect-[4/3] w-full rounded-2xl object-cover shadow-sm"
          />
          <div>
            <SectionHeading eyebrow="Our story" title="Rooted in care, driven by excellence" />
            <div className="flex flex-col gap-4 text-muted-foreground">
              {story.map((p) => (
                <p key={p} className="leading-relaxed">
                  {p}
                </p>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Mission & vision */}
      <section className="border-y bg-muted/30">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-16 sm:py-20 md:grid-cols-2">
          <Card>
            <CardHeader>
              <div className="mb-2 grid size-11 place-items-center rounded-lg bg-brand/10 text-brand">
                <Target className="size-6" />
              </div>
              <CardTitle>Our mission</CardTitle>
            </CardHeader>
            <CardContent className="text-muted-foreground">{mission}</CardContent>
          </Card>
          <Card>
            <CardHeader>
              <div className="mb-2 grid size-11 place-items-center rounded-lg bg-brand/10 text-brand">
                <Eye className="size-6" />
              </div>
              <CardTitle>Our vision</CardTitle>
            </CardHeader>
            <CardContent className="text-muted-foreground">{vision}</CardContent>
          </Card>
        </div>
      </section>

      {/* Values */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:py-20">
        <SectionHeading eyebrow="What we stand for" title="Our core values" align="center" />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {values.map((v) => (
            <Card key={v.title}>
              <CardHeader>
                <div className="mb-2 grid size-11 place-items-center rounded-lg bg-brand/10 text-brand">
                  <v.icon className="size-6" />
                </div>
                <CardTitle>{v.title}</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">{v.description}</CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Principal's message */}
      <section className="border-t bg-muted/30">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:py-20">
          <div className="grid items-center gap-10 md:grid-cols-[240px_1fr]">
            <img
              src={principal.image}
              alt={principal.name}
              className="mx-auto size-48 rounded-2xl object-cover shadow-sm md:size-60"
            />
            <div>
              <SectionHeading eyebrow="Principal's message" title="&ldquo;Every child matters.&rdquo;" />
              <p className="text-lg leading-relaxed text-muted-foreground">{principal.message}</p>
              <p className="mt-4 font-semibold">{principal.name}</p>
              <p className="text-sm text-muted-foreground">{principal.title}</p>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
