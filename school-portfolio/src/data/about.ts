import {
  Eye,
  HeartHandshake,
  Lightbulb,
  ShieldCheck,
  Target,
  Users,
} from "lucide-react"
import type { Principal, ValueItem } from "@/types"

export const story: string[] = [
  "Founded in 2005, Sunrise International School began with a single classroom and a simple belief: that every child deserves an education that is both rigorous and joyful.",
  "Two decades later, we are a thriving community of more than 1,800 students, guided by teachers who care deeply about each learner's progress — in the classroom and beyond it.",
  "Our modern campus in New Baneshwor brings together bright classrooms, science and computer labs, a rich library, art and music studios, and open space for sport and play.",
]

export const storyImage =
  "https://images.unsplash.com/photo-1516979187457-637abb4f9353?w=900&q=70&auto=format&fit=crop"

export const mission =
  "To nurture confident, curious and compassionate learners who are prepared to succeed in a changing world."

export const vision =
  "To be a school where academic excellence and strong character grow side by side, and where every student discovers their potential."

export const values: ValueItem[] = [
  { title: "Excellence", description: "We set high standards and support every student to reach them.", icon: Target },
  { title: "Integrity", description: "We act with honesty, fairness and respect for all.", icon: ShieldCheck },
  { title: "Curiosity", description: "We encourage questions, creativity and a lifelong love of learning.", icon: Lightbulb },
  { title: "Community", description: "We work together — students, teachers and parents — as one family.", icon: Users },
  { title: "Empathy", description: "We care for one another and for the world around us.", icon: HeartHandshake },
  { title: "Vision", description: "We prepare students not just for exams, but for life.", icon: Eye },
]

export const principal: Principal = {
  name: "Dr. Anil Sharma",
  title: "Principal",
  message:
    "At Sunrise, we believe education is not only about results — it is about raising kind, capable young people. I warmly invite you to visit our campus and see the energy, curiosity and warmth that make our school a second home for every child.",
  image:
    "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400&q=70&auto=format&fit=crop",
}
