import type { Program } from "@/types"

export const programs: Program[] = [
  {
    title: "Early Years",
    level: "Nursery – UKG",
    description:
      "A playful, Montessori-inspired start where little learners build confidence, language and social skills.",
    image: "https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=800&q=70&auto=format&fit=crop",
    subjects: ["Play-based learning", "Early literacy", "Numeracy", "Art & music"],
  },
  {
    title: "Primary School",
    level: "Grade 1 – 5",
    description:
      "A broad, activity-rich curriculum that builds strong foundations in language, maths and science.",
    image: "https://images.unsplash.com/photo-1577896851231-70ef18881754?w=800&q=70&auto=format&fit=crop",
    subjects: ["English", "Mathematics", "Science", "Social Studies", "Computer"],
  },
  {
    title: "Lower Secondary",
    level: "Grade 6 – 8",
    description:
      "Students deepen their knowledge and independence through project work and critical thinking.",
    image: "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800&q=70&auto=format&fit=crop",
    subjects: ["English", "Mathematics", "Science", "Social Studies", "Computer", "Optional Maths"],
  },
  {
    title: "Secondary (SEE)",
    level: "Grade 9 – 10",
    description:
      "A focused programme preparing students for the SEE with strong academic support and guidance.",
    image: "https://images.unsplash.com/photo-1567168544813-cc03465b4fa8?w=800&q=70&auto=format&fit=crop",
    subjects: ["Science", "Mathematics", "English", "Nepali", "Social Studies", "Optional Maths"],
  },
  {
    title: "Higher Secondary (+2)",
    level: "Grade 11 – 12",
    description:
      "Specialised streams that open doors to university and career pathways at home and abroad.",
    image: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&q=70&auto=format&fit=crop",
    subjects: ["Science", "Management", "Humanities"],
  },
]
