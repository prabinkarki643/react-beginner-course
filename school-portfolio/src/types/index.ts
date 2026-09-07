import type { LucideIcon } from "lucide-react"
import type { ComponentType, SVGProps } from "react"

// Any icon-shaped component — both a LucideIcon and our inline brand SVGs satisfy this.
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
  shortName: string
  motto: string
  description: string
  established: number
  email: string
  phone: string
  address: string
  /** Google Maps "output=embed" URL — works in an <iframe> with no API key. */
  mapEmbedUrl: string
  socials: SocialLink[]
}

export interface HeroContent {
  eyebrow: string
  title: string
  titleAccent: string
  subtitle: string
  image: string
  primaryCta: { label: string; href: string }
  secondaryCta: { label: string; href: string }
}

export interface Stat {
  label: string
  value: string
  icon: LucideIcon
}

export interface Feature {
  title: string
  description: string
  icon: LucideIcon
}

export interface ValueItem {
  title: string
  description: string
  icon: LucideIcon
}

export interface Principal {
  name: string
  title: string
  message: string
  image: string
}

export interface Program {
  title: string
  level: string
  description: string
  image: string
  subjects: string[]
}

export interface FacultyMember {
  name: string
  role: string
  subject: string
  image: string
}

export interface GalleryImage {
  src: string
  alt: string
}
