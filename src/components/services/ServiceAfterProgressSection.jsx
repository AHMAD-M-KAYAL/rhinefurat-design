export default function ServiceAfterProgressSection({
  items = [],
  heading = "After Progress",
  sectionDescription = "What your organization can expect once collaboration starts and the team begins delivering milestones.",
}) {
  const normalizedItems = Array.isArray(items) ? items : [];
  const displayItems = normalizedItems.filter(
    (item) => item?.title || item?.description
  );

  if (!displayItems.length) {
    return null;
  }

  return (
    <section className="bg-background px-6 py-16 text-foreground sm:py-20">
      <div className="mx-auto w-full max-w-3xl">
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {heading}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-foreground/60 sm:text-base">
            {sectionDescription}
          </p>
        </div>

        <div className="space-y-3">
          {displayItems.map((item, index) => (
            <article
              key={`${item.title}-${index}`}
              className="grid w-full gap-4 rounded-xl border border-border bg-muted p-4 lg:grid-cols-[6rem_1fr]"
            >
              <div className="flex items-center justify-center rounded-lg bg-primary-light py-3">
                <span className="text-3xl font-bold text-primary">
                  {index + 1}
                </span>
              </div>

              <div className="rounded-lg bg-background px-5 py-4 text-center lg:text-left">
                <h3 className="text-base font-semibold text-foreground sm:text-lg">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-foreground/60">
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
