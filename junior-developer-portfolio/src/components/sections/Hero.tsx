import { profile } from "@/data/profile"
import { siteConfig } from "@/data/site"

export function Hero() {
  return (
    <section id="home" className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-20 md:grid-cols-2">
      <div className="flex flex-col gap-5">
        <span className="w-fit rounded-full bg-brand/10 px-3 py-1 text-sm font-medium text-brand">
          {profile.eyebrow}
        </span>
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          {profile.headline} <span className="text-primary">{profile.headlineAccent}</span>
        </h1>
        <p className="max-w-prose text-lg text-muted-foreground">{profile.subheadline}</p>
        <div className="flex gap-3">
          <a
            href="#projects"
            className="rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground"
          >
            View my work
          </a>
          <a
            href="#contact"
            className="rounded-md border px-5 py-2.5 text-sm font-medium"
          >
            Contact me
          </a>
        </div>
      </div>
      <img
        src={profile.photo}
        alt={siteConfig.name}
        className="mx-auto size-56 rounded-2xl object-cover md:size-72"
      />
    </section>
  )
}
