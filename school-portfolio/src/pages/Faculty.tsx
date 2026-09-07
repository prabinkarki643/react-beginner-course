import { PageHeader } from "@/components/shared/page-header"
import { Card, CardContent } from "@/components/ui/card"
import { faculty } from "@/data/faculty"

export function Faculty() {
  return (
    <>
      <PageHeader
        title="Our faculty"
        subtitle="Meet a few of the dedicated teachers who make learning at Sunrise come alive."
      />

      <section className="mx-auto max-w-6xl px-4 py-16 sm:py-20">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {faculty.map((m) => (
            <Card key={m.name} className="text-center">
              <img src={m.image} alt={m.name} className="aspect-square w-full object-cover" />
              <CardContent className="flex flex-col gap-0.5 py-5">
                <p className="font-semibold">{m.name}</p>
                <p className="text-sm text-primary">{m.role}</p>
                <p className="text-sm text-muted-foreground">{m.subject}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </>
  )
}
