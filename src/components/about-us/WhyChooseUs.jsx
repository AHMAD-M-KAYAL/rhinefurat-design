export default function WhyChooseUs({ items }) {
  return (
    <section className="bg-[linear-gradient(180deg,#ffffff_0%,#f7faf7_100%)] px-5 py-16 text-slate-900 sm:py-20">
      <div className="mx-auto w-full max-w-6xl">
        <div className="mb-8 max-w-2xl">
          <h2 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            Why Choose Us
          </h2>
        </div>

        <div className="space-y-4">
          {items.map((item, index) => (
            <article
              key={`${item.title}-${index}`}
              className="grid gap-4 rounded-2xl border border-[#398141]/20 bg-white p-5 sm:grid-cols-[3rem_1fr] sm:items-start sm:p-6"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#398141] text-lg font-semibold text-white">
                {index + 1}
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-semibold text-slate-900">{item.title}</h3>
                <p className="text-sm leading-7 text-slate-600 sm:text-base">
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
