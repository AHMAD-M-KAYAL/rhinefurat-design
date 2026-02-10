export default function CompanyValues({ items }) {
  return (
    <section className="bg-background px-6 py-20 text-foreground sm:py-28">
      <div className="mx-auto w-full max-w-7xl">
        <div className="mb-10 max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Company Value
          </h2>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {items.map((item, index) => (
            <article
              key={`${item.title}-${index}`}
              className="overflow-hidden rounded-2xl border border-border bg-muted"
            >
              {item.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={item.image}
                  alt={item.title}
                  className="h-52 w-full object-cover"
                />
              ) : null}

              <div className="space-y-2 p-6">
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
