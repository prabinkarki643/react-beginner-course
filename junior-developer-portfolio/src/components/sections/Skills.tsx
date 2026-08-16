import { skillCategories } from "@/data/skills"

export function Skills() {
  return (
    <section id="skills" className="mx-auto max-w-6xl px-4 py-20">
      <h2 className="mb-8 text-2xl font-semibold">Skills</h2>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {skillCategories.map((category) => (
          <div key={category.title} className="rounded-xl border p-5">
            <div className="mb-3 flex items-center gap-2">
              <category.icon className="size-5 text-primary" />
              <h3 className="font-medium">{category.title}</h3>
            </div>

            <ul className="flex flex-wrap gap-2">
              {category.skills.map((skill) => (
                <li
                  key={skill}
                  className="rounded-md bg-muted px-2.5 py-1 text-sm text-muted-foreground"
                >
                  {skill}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}
