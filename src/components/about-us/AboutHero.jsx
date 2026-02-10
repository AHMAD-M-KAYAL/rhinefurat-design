export default function AboutHero({ title, description, image }) {
  return (
    <section className="bg-[linear-gradient(140deg,#ffffff_0%,#f7faf7_45%,#eef7ef_100%)] px-5 pb-16 pt-14 text-slate-900 sm:pb-20 sm:pt-18">
      <div className="mx-auto grid w-full max-w-6xl items-center gap-10 lg:grid-cols-[1.05fr_1fr]">
        <div className="space-y-5">
          <h1
            className="text-3xl font-semibold leading-tight tracking-tight text-slate-900 sm:text-5xl"
            style={{ fontFamily: '"Palatino Linotype", "Book Antiqua", Palatino, serif' }}
          >
            {title}
          </h1>
          <p className="text-base leading-8 text-slate-600 sm:text-lg">
            {description}
          </p>
        </div>

        {image ? (
          <div className="overflow-hidden rounded-[1.75rem] border border-[#398141]/15 bg-white shadow-lg shadow-[#398141]/10">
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
