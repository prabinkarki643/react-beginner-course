import { PageHeader } from "@/components/shared/page-header"
import { gallery } from "@/data/gallery"

export function Gallery() {
  return (
    <>
      <PageHeader
        title="Campus gallery"
        subtitle="A glimpse of everyday life at Sunrise — in the classroom, the lab, the field and the studio."
      />

      <section className="mx-auto max-w-6xl px-4 py-16 sm:py-20">
        <div className="columns-1 gap-4 sm:columns-2 lg:columns-3 [&>img]:mb-4">
          {gallery.map((img) => (
            <img
              key={img.src}
              src={img.src}
              alt={img.alt}
              loading="lazy"
              className="w-full break-inside-avoid rounded-xl object-cover shadow-sm transition hover:opacity-90"
            />
          ))}
        </div>
      </section>
    </>
  )
}
