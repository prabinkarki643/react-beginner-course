interface PageHeaderProps {
  title: string
  subtitle?: string
  image?: string
}

export function PageHeader({ title, subtitle, image }: PageHeaderProps) {
  return (
    <section className="relative overflow-hidden border-b bg-muted/40">
      {image && (
        <img
          src={image}
          alt=""
          className="absolute inset-0 h-full w-full object-cover opacity-15"
        />
      )}
      <div className="relative mx-auto max-w-6xl px-4 py-16 text-center sm:py-20">
        <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">{title}</h1>
        {subtitle && (
          <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">{subtitle}</p>
        )}
      </div>
    </section>
  )
}
