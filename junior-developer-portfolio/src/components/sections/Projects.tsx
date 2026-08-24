import { useState } from "react"
import { projects } from "@/data/projects"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"

export function Projects() {
  // The lifted state: which tag is active, or null for "All".
  const [activeTag, setActiveTag] = useState<string | null>(null)

  // Build the list of unique tech tags from every project.
  const allTags = Array.from(new Set(projects.flatMap((p) => p.tech)))

  // If a tag is active, keep only projects that include it.
  const visibleProjects = activeTag
    ? projects.filter((p) => p.tech.includes(activeTag))
    : projects

  return (
    <section id="projects" className="mx-auto max-w-6xl px-4 py-20">
      <h2 className="mb-6 text-2xl font-semibold">Projects</h2>

      {/* Filter buttons — data down (activeTag), callback up (setActiveTag) */}
      <div className="mb-8 flex flex-wrap gap-2">
        <Button
          variant={activeTag === null ? "default" : "outline"}
          size="sm"
          onClick={() => setActiveTag(null)}
        >
          All
        </Button>
        {allTags.map((tag) => (
          <Button
            key={tag}
            variant={activeTag === tag ? "default" : "outline"}
            size="sm"
            onClick={() => setActiveTag(tag)}
          >
            {tag}
          </Button>
        ))}
      </div>

      {/* The list, filtered by the same state */}
      {visibleProjects.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2">
          {visibleProjects.map((project) => (
            <Card key={project.title}>
              <CardHeader>
                <CardTitle>{project.title}</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <p className="text-sm text-muted-foreground">{project.description}</p>
                <div className="flex flex-wrap gap-2">
                  {project.tech.map((t) => (
                    <Badge key={t} variant="secondary">
                      {t}
                    </Badge>
                  ))}
                </div>
                {project.sourceUrl && (
                  <a
                    href={project.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className={buttonVariants({ variant: "outline", size: "sm", className: "w-fit" })}
                  >
                    View source
                  </a>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <p className="rounded-lg border border-dashed p-8 text-center text-muted-foreground">
          No projects use “{activeTag}” yet. Try another filter.
        </p>
      )}
    </section>
  )
}
