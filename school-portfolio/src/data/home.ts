import {
  Award,
  BookOpen,
  GraduationCap,
  HeartHandshake,
  Microscope,
  Palette,
  Trophy,
  Users,
} from "lucide-react"
import type { Feature, HeroContent, Stat } from "@/types"

export const hero: HeroContent = {
  eyebrow: "Admissions open for 2025",
  title: "A modern school where every child",
  titleAccent: "loves to learn.",
  subtitle:
    "From Early Years to Higher Secondary, we blend strong academics with sports, arts and character — on a safe, friendly campus in the heart of Kathmandu.",
  image:
    "https://images.unsplash.com/photo-1562774053-701939374585?w=1400&q=70&auto=format&fit=crop",
  primaryCta: { label: "Apply now", href: "/contact" },
  secondaryCta: { label: "Explore academics", href: "/academics" },
}

export const stats: Stat[] = [
  { label: "Years of excellence", value: "20+", icon: Award },
  { label: "Happy students", value: "1,800+", icon: Users },
  { label: "Qualified teachers", value: "120+", icon: GraduationCap },
  { label: "Academic programs", value: "5", icon: BookOpen },
]

export const features: Feature[] = [
  {
    title: "Experienced teachers",
    description: "A caring, qualified faculty who know every student by name and help them grow.",
    icon: GraduationCap,
  },
  {
    title: "Modern science labs",
    description: "Well-equipped physics, chemistry, biology and computer labs for hands-on learning.",
    icon: Microscope,
  },
  {
    title: "Arts & music",
    description: "Dedicated studios for art, music and dance so creativity has room to flourish.",
    icon: Palette,
  },
  {
    title: "Sports & activities",
    description: "Football, basketball, athletics and clubs that build teamwork and confidence.",
    icon: Trophy,
  },
  {
    title: "Rich library",
    description: "A quiet, well-stocked library with thousands of books and digital resources.",
    icon: BookOpen,
  },
  {
    title: "Values first",
    description: "Discipline, empathy and integrity are woven into everyday school life.",
    icon: HeartHandshake,
  },
]
