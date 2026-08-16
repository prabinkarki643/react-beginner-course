import { Code2, Layout, Wrench } from "lucide-react"
import type { SkillCategory } from "@/types"

export const skillCategories: SkillCategory[] = [
  { title: "Languages", icon: Code2, skills: ["HTML", "CSS", "JavaScript", "TypeScript"] },
  { title: "Frontend", icon: Layout, skills: ["React", "React Router", "Tailwind CSS", "shadcn/ui"] },
  { title: "Tooling", icon: Wrench, skills: ["Git & GitHub", "Vite", "npm"] },
]
