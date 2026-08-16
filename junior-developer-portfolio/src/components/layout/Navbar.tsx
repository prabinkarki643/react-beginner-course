import { navItems } from "@/data/navigation"
import { siteConfig } from "@/data/site"
import { ModeToggle } from "@/components/mode-toggle"

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        {/* Brand — read from the data file */}
        <a href="#home" className="font-semibold tracking-tight">
          {siteConfig.name}
        </a>

        {/* Desktop nav links, built from the navItems array */}
        <nav className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rounded-md px-3 py-2 text-sm text-muted-foreground hover:text-foreground"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Right side: Resume + theme toggle */}
        <div className="flex items-center gap-2">
          <a
            href={siteConfig.resumeUrl}
            target="_blank"
            rel="noreferrer"
            className="hidden rounded-md border px-3 py-2 text-sm font-medium hover:bg-muted md:inline-flex"
          >
            Resume
          </a>
          <ModeToggle />
        </div>
      </div>
    </header>
  )
}
