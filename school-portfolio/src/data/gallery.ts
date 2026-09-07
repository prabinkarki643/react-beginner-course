import type { GalleryImage } from "@/types"

const u = (id: string) =>
  `https://images.unsplash.com/${id}?w=800&q=70&auto=format&fit=crop`

export const gallery: GalleryImage[] = [
  { src: u("photo-1503676260728-1c00da094a0b"), alt: "A teacher leading a lively classroom" },
  { src: u("photo-1580582932707-520aed937b7b"), alt: "Young students learning together" },
  { src: u("photo-1509062522246-3755977927d7"), alt: "Students in a bright classroom" },
  { src: u("photo-1541178735493-479c1a27ed24"), alt: "The school library" },
  { src: u("photo-1567168544813-cc03465b4fa8"), alt: "A hands-on science lab session" },
  { src: u("photo-1513258496099-48168024aec0"), alt: "Students on the sports field" },
  { src: u("photo-1498079022511-d15614cb1c02"), alt: "An art and music class" },
  { src: u("photo-1522202176988-66273c2fd55f"), alt: "Students working on a group project" },
]
