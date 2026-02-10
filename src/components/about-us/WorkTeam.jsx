export default function WorkTeam({ items }) {
  return (
    <section className="bg-background px-6 pb-20 pt-16 text-foreground sm:pb-28">
      <div className="mx-auto w-full max-w-7xl">
        <div className="mb-10 max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Work Team
          </h2>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {items.map((member, index) => (
            <article
              key={`${member.name}-${index}`}
              className="overflow-hidden rounded-2xl border border-border bg-muted"
            >
              {member.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={member.image}
                  alt={member.name}
                  className="h-56 w-full object-cover"
                />
              ) : null}

              <div className="space-y-2 p-6">
                <h3 className="text-lg font-semibold text-foreground">{member.name}</h3>
                <p className="text-sm leading-relaxed text-foreground/60">{member.description}</p>
                <a
                  href={`mailto:${member.email}`}
                  className="block text-sm font-medium text-primary hover:text-primary-dark"
                >
                  {member.email}
                </a>
                {member.linkedin ? (
                  <a
                    href={member.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex rounded-lg border border-border px-3.5 py-1.5 text-xs font-medium text-primary transition hover:border-primary/30 hover:bg-primary-light"
                  >
                    LinkedIn
                  </a>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
