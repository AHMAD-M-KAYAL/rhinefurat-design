export default function AboutHero({ title, description, image }) {
  return (
    <section className="bg-muted px-6 pb-16 pt-14 text-foreground sm:pb-20">
      <div className="mx-auto grid w-full max-w-7xl items-center gap-12 lg:grid-cols-[1.05fr_1fr]">
        <div className="space-y-5">
          <h1 className="text-balance text-3xl font-bold leading-tight tracking-tight text-foreground sm:text-5xl">
            {title}
          </h1>
          <p className="text-base leading-relaxed text-foreground/60 sm:text-lg">
            {description}
          </p>
        </div>

        {image ? (
          <div className="overflow-hidden rounded-2xl border border-border bg-background">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={image}
              alt={title}
              className="h-full min-h-[260px] w-full object-cover sm:min-h-[360px]"
            />
          </div>
        ) : null}
      </div>
    </section>
  );
}
