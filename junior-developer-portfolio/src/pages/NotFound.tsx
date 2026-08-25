import { Link } from "react-router-dom"
import { buttonVariants } from "@/components/ui/button"

export function NotFound() {
  return (
    <section className="mx-auto flex max-w-md flex-col items-center gap-4 px-4 py-24 text-center">
      <p className="text-6xl font-bold text-primary">404</p>
      <h1 className="text-2xl font-semibold">Page not found</h1>
      <p className="text-muted-foreground">The page you are looking for doesn’t exist.</p>
      <Link to="/" className={buttonVariants()}>Back home</Link>
    </section>
  )
}
