import { PageHeader } from "@/components/shared/page-header"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { programs } from "@/data/academics"

export function Academics() {
  return (
    <>
      <PageHeader
        title="Academics"
        subtitle="A clear, connected pathway from Early Years to Higher Secondary — with the right challenge at every stage."
        image="https://images.unsplash.com/photo-1541178735493-479c1a27ed24?w=1400&q=70&auto=format&fit=crop"
      />

      <section className="mx-auto max-w-6xl px-4 py-16 sm:py-20">
        <div className="grid gap-8 lg:grid-cols-2">
          {programs.map((p) => (
            <Card key={p.title}>
              <img src={p.image} alt={p.title} className="h-48 w-full object-cover" />
              <CardHeader>
                <Badge variant="secondary" className="w-fit">{p.level}</Badge>
                <CardTitle className="mt-1 text-xl">{p.title}</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <p className="text-sm text-muted-foreground">{p.description}</p>
                <Separator />
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Key subjects
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {p.subjects.map((s) => (
                      <Badge key={s} variant="secondary">{s}</Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </>
  )
}
