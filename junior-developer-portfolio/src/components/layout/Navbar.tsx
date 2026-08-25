import { useState } from "react"
import { Link, NavLink } from "react-router-dom"
import { Menu, X } from "lucide-react"
import { navItems } from "@/data/navigation"
import { siteConfig } from "@/data/site"
import { Button } from "@/components/ui/button"
import { ModeToggle } from "@/components/mode-toggle"

export function Navbar() {
  const [open, setOpen] = useState(false)
  return (
    <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link to="/" className="font-semibold tracking-tight">{siteConfig.name}</Link>

        <nav className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => (
            <a key={item.href} href={item.href}
               className="rounded-md px-3 py-2 text-sm text-muted-foreground hover:text-foreground">
              {item.label}
            </a>
          ))}
          <NavLink to="/dashboard"
            className={({ isActive }) =>
              `rounded-md px-3 py-2 text-sm ${isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"}`}>
            Dashboard
          </NavLink>
        </nav>

        <div className="flex items-center gap-2">
          <a href={siteConfig.resumeUrl} target="_blank" rel="noreferrer"
             className="hidden rounded-md border px-3 py-2 text-sm font-medium hover:bg-muted md:inline-flex">
            Resume
          </a>
          <ModeToggle />
          <Button variant="ghost" size="icon" className="md:hidden"
                  aria-label="Toggle menu" onClick={() => setOpen((v) => !v)}>
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </Button>
        </div>
      </div>

      {open && (
        <nav className="border-t bg-background md:hidden">
          <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-3">
            {navItems.map((item) => (
              <a key={item.href} href={item.href} onClick={() => setOpen(false)}
                 className="rounded-md px-3 py-2 text-sm hover:bg-muted">{item.label}</a>
            ))}
            <Link to="/dashboard" onClick={() => setOpen(false)}
                  className="rounded-md px-3 py-2 text-sm hover:bg-muted">Dashboard</Link>
            <a href={siteConfig.resumeUrl} target="_blank" rel="noreferrer" onClick={() => setOpen(false)}
               className="rounded-md px-3 py-2 text-sm font-medium hover:bg-muted">Resume</a>
          </div>
        </nav>
      )}
    </header>
  )
}
