export default function WorkTeam({ items }) {
  return (
    <section className="bg-white px-5 pb-20 pt-16 text-slate-900">
      <div className="mx-auto w-full max-w-6xl">
        <div className="mb-8 max-w-2xl">
          <h2 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            Work Team
          </h2>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {items.map((member, index) => (
            <article
              key={`${member.name}-${index}`}
              className="overflow-hidden rounded-2xl border border-[#398141]/20 bg-[linear-gradient(165deg,#f7fbf7_0%,#ffffff_100%)]"
            >
              {member.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={member.image}
                  alt={member.name}
                  className="h-56 w-full object-cover"
                />
              ) : null}

              <div className="space-y-3 p-6">
                <h3 className="text-xl font-semibold text-slate-900">{member.name}</h3>
                <p className="text-sm leading-7 text-slate-600">{member.description}</p>
                <a
                  href={`mailto:${member.email}`}
                  className="block text-sm font-medium text-[#2f6a35] hover:text-[#244f29]"
                >
                  {member.email}
                </a>
                {member.linkedin ? (
                  <a
                    href={member.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex rounded-full border border-[#398141]/30 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-[#2f6a35] transition hover:border-[#398141]/60 hover:bg-[#398141]/10"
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
