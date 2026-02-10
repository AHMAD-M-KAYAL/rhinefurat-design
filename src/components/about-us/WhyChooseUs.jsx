export default function WhyChooseUs({ items }) {
  return (
    <section className="bg-muted px-6 py-20 text-foreground sm:py-28">
      <div className="mx-auto w-full max-w-7xl">
        <div className="mb-10 max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Why Choose Us
          </h2>
        </div>

        <div className="space-y-3">
          {items.map((item, index) => (
            <article
              key={`${item.title}-${index}`}
              className="grid gap-5 rounded-xl border border-border bg-background p-5 sm:grid-cols-[3rem_1fr] sm:items-start sm:p-6"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-sm font-semibold text-white">
                {index + 1}
              </div>
              <div className="space-y-1.5">
                <h3 className="text-lg font-semibold text-foreground">{item.title}</h3>
                <p className="text-sm leading-relaxed text-foreground/60">
                  {item.description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
