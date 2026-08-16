import { projects } from "@/data/projects"

export function Projects() {
  // Early return: an empty-state message when there is nothing to show.
  if (projects.length === 0) {
    return (
      <section id="projects" className="mx-auto max-w-6xl px-4 py-20">
        <h2 className="mb-8 text-2xl font-semibold">Projects</h2>
        <div className="rounded-xl border border-dashed p-10 text-center text-muted-foreground">
          <p className="font-medium">No projects yet.</p>
          <p className="text-sm">Once I ship something, it will show up here.</p>
        </div>
      </section>
    )
  }

  return (
    <section id="projects" className="mx-auto max-w-6xl px-4 py-20">
      <h2 className="mb-8 text-2xl font-semibold">Projects</h2>

      <div className="grid gap-6 md:grid-cols-2">
        {projects.map((project) => (
          <article key={project.title} className="overflow-hidden rounded-xl border">
            <div className="relative">
              <img
                src={project.image}
                alt={project.title}
                className="h-44 w-full object-cover"
              />
              {/* && : the badge only appears when featured is true */}
              {project.featured && (
                <span className="absolute left-3 top-3 rounded-full bg-primary px-2.5 py-1 text-xs font-medium text-primary-foreground">
                  Featured
                </span>
              )}
            </div>

            <div className="flex flex-col gap-3 p-5">
              <h3 className="text-lg font-semibold">{project.title}</h3>
              <p className="text-sm text-muted-foreground">{project.description}</p>

              {/* a small list of tech tags */}
              <ul className="flex flex-wrap gap-2">
                {project.tech.map((tech) => (
                  <li
                    key={tech}
                    className="rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground"
                  >
                    {tech}
                  </li>
                ))}
              </ul>

              <div className="mt-2 flex gap-3">
                {/* ternary-style: each link only shows if that URL exists */}
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-sm font-medium text-primary hover:underline"
                  >
                    Live demo
                  </a>
                )}
                {project.sourceUrl && (
                  <a
                    href={project.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-sm font-medium text-muted-foreground hover:text-foreground hover:underline"
                  >
                    Source code
                  </a>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
