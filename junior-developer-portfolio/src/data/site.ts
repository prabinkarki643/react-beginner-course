import { Mail } from "lucide-react"
import { GithubIcon, LinkedinIcon } from "@/components/shared/brand-icons"
import type { SiteConfig } from "@/types"

export const siteConfig: SiteConfig = {
  name: "Your Name",
  role: "Junior Frontend Developer",
  tagline: "I build clean, modern web apps with React.",
  email: "your.name@example.com",
  location: "Kathmandu, Nepal",
  resumeUrl: "https://drive.google.com/file/d/PUT-YOUR-FILE-ID/view",
  socials: [
    { label: "GitHub", href: "https://github.com/your-username", icon: GithubIcon },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/your-username", icon: LinkedinIcon },
    { label: "Email", href: "mailto:your.name@example.com", icon: Mail },
  ],
}
