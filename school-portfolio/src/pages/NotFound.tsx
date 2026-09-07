import { Link } from "react-router-dom"
import { buttonVariants } from "@/components/ui/button"

export function NotFound() {
  return (
    <section className="mx-auto flex max-w-md flex-col items-center gap-4 px-4 py-28 text-center">
      <p className="text-6xl font-bold text-primary">404</p>
      <h1 className="text-2xl font-semibold">Page not found</h1>
      <p className="text-muted-foreground">
        Sorry, we couldn&apos;t find the page you were looking for.
      </p>
      <Link to="/" className={buttonVariants()}>Back to home</Link>
    </section>
  )
}
