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
    <section className="bg-[linear-gradient(180deg,#ffffff_0%,#f7faf7_100%)] px-4 py-5 text-slate-900 sm:py-6">
      <div className="mx-auto w-full max-w-[48rem]">
        <div className="mb-4 text-center">
          <h2 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
            {heading}
          </h2>
          <p className="mt-2 text-sm leading-7 text-slate-600 sm:text-base">
            {sectionDescription}
          </p>
        </div>

        <div className="space-y-[0.65rem]">
          {displayItems.map((item, index) => (
            <article
              key={`${item.title}-${index}`}
              className="grid w-full gap-[0.55rem] rounded-[0.9rem] border border-[#398141]/20 bg-[#f4fbf5] p-[0.56rem] sm:p-3 lg:grid-cols-[10rem_1fr]"
            >
              <div className="flex items-center justify-center rounded-[0.75rem] bg-[#e2f2e5] py-3">
                <span className="text-[3.75rem] font-bold leading-none text-transparent [-webkit-text-stroke:1.5px_#398141]">
                  {index + 1}
                </span>
              </div>

              <div className="rounded-[0.75rem] bg-white px-4 py-4 text-center sm:px-5">
                <h3 className="text-lg font-semibold leading-tight text-slate-900 sm:text-xl">
                  {item.title}
                </h3>
                <p className="mx-auto mt-2 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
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
