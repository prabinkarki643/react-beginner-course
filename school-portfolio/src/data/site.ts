import { FacebookIcon, InstagramIcon, YoutubeIcon } from "@/components/shared/brand-icons"
import type { SiteConfig } from "@/types"

export const siteConfig: SiteConfig = {
  name: "Sunrise International School",
  shortName: "Sunrise",
  motto: "Learn today, lead tomorrow.",
  description:
    "A co-educational school in Kathmandu offering a nurturing, modern education from Early Years to Higher Secondary.",
  established: 2005,
  email: "info@sunriseschool.edu.np",
  phone: "+977 1 4567890",
  address: "New Baneshwor, Kathmandu, Nepal",
  // Google Maps "output=embed" URL — works inside an <iframe> without an API key.
  mapEmbedUrl:
    "https://maps.google.com/maps?q=New%20Baneshwor%2C%20Kathmandu&t=&z=14&ie=UTF8&iwloc=&output=embed",
  socials: [
    { label: "Facebook", href: "https://facebook.com", icon: FacebookIcon },
    { label: "Instagram", href: "https://instagram.com", icon: InstagramIcon },
    { label: "YouTube", href: "https://youtube.com", icon: YoutubeIcon },
  ],
}
