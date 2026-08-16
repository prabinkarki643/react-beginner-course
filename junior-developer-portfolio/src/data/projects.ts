import type { ProjectItem } from "@/types"

export const projects: ProjectItem[] = [
  {
    title: "This Portfolio",
    description:
      "The site you're looking at — built with Vite, React, Tailwind and shadcn/ui, deployed on Firebase.",
    image: "/images/projects/portfolio.png",
    tech: ["React", "TypeScript", "Tailwind", "shadcn/ui"],
    liveUrl: "https://your-portfolio.web.app",
    sourceUrl: "https://github.com/your-username/my-portfolio",
    featured: true,
  },
  {
    title: "Weather Lookup",
    description: "A small practice app that fetches and displays data from a public API.",
    image: "/images/projects/weather.png",
    tech: ["React", "Axios", "React Query"],
    sourceUrl: "https://github.com/your-username/weather-lookup",
  },
]
