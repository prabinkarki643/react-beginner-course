import type { NavItem } from "@/types"

// Multi-page navigation — each href is a route path (React Router), not an anchor.
export const navItems: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Academics", href: "/academics" },
  { label: "Faculty", href: "/faculty" },
  { label: "Gallery", href: "/gallery" },
  { label: "Contact", href: "/contact" },
]
