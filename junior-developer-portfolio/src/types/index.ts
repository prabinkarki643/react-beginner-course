import type { LucideIcon } from "lucide-react"
import type { ComponentType, SVGProps } from "react"

// Any icon-shaped component — both a LucideIcon and our inline brand SVGs
// (see components/shared/brand-icons.tsx) satisfy this.
export type IconComponent = ComponentType<SVGProps<SVGSVGElement>>

export interface NavItem {
  label: string
  href: string
}

export interface SocialLink {
  label: string
  href: string
  icon: IconComponent
}

export interface SiteConfig {
  name: string
  role: string
  tagline: string
  email: string
  location: string
  resumeUrl: string
  socials: SocialLink[]
}

export interface QuickFact {
  label: string
  value: string
  icon: LucideIcon
}

export interface ProfileContent {
  eyebrow: string
  headline: string
  headlineAccent: string
  subheadline: string
  photo: string
  aboutParagraphs: string[]
  quickFacts: QuickFact[]
}

export interface SkillCategory {
  title: string
  icon: LucideIcon
  skills: string[]
}

export interface ProjectItem {
  title: string
  description: string
  image: string
  tech: string[]
  liveUrl?: string
  sourceUrl?: string
  featured?: boolean
}
