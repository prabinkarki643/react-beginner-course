import { Briefcase, GraduationCap, Languages, MapPin } from "lucide-react"
import type { ProfileContent } from "@/types"

export const profile: ProfileContent = {
  eyebrow: "Available for work",
  headline: "I turn ideas into",
  headlineAccent: "web apps.",
  subheadline:
    "Second-year BCA student learning modern React. I enjoy building tidy, responsive interfaces.",
  photo: "/images/profile.jpg",
  aboutParagraphs: [
    "Hi — I'm a BCA student based in Kathmandu, learning front-end development with React and TypeScript.",
    "I like writing readable code and using tools that solve real problems: Tailwind, shadcn/ui, React Query.",
    "I'm looking for an internship where I can keep learning and contribute to a real product.",
  ],
  quickFacts: [
    { label: "Location", value: "Kathmandu, Nepal", icon: MapPin },
    { label: "Focus", value: "React · TypeScript", icon: Briefcase },
    { label: "Education", value: "BCA (2nd year)", icon: GraduationCap },
    { label: "Languages", value: "English · Nepali", icon: Languages },
  ],
}
