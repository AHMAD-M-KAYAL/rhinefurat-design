"use client";

import { useMemo, useState } from "react";

export default function ServiceHowWorkSection({
  items = [],
  heading = "How We Work",
  sectionDescription = "A clear and practical process that helps your team move from kickoff to delivery with confidence.",
}) {
  const normalizedItems = useMemo(
    () =>
      (Array.isArray(items) ? items : []).filter(
        (item) => item?.title || item?.description || item?.image?.url
      ),
    [items]
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const safeActiveIndex =
    activeIndex >= normalizedItems.length
      ? Math.max(normalizedItems.length - 1, 0)
      : activeIndex;
  const activeItem = normalizedItems[safeActiveIndex] || normalizedItems[0];
  const activeImage = activeItem?.image?.url;

  if (!normalizedItems.length) {
    return null;
  }

  return (
    <section className="bg-[linear-gradient(180deg,#f7faf7_0%,#ffffff_100%)] px-5 py-8 text-slate-900 sm:py-10">
      <div className="mx-auto w-full max-w-6xl">
        <div className="mb-5 max-w-3xl text-center lg:mb-7 lg:text-left">
          <h2 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            {heading}
          </h2>
          <p className="mt-2 text-sm leading-7 text-slate-600 sm:text-base">
            {sectionDescription}
          </p>
        </div>

        <div className="grid w-full gap-4 lg:grid-cols-[1.05fr_1fr]">
          <div className="space-y-3">
            {normalizedItems.map((item, index) => {
              const isActive = index === safeActiveIndex;

              return (
                <button
                  key={`${item.title}-${index}`}
                  type="button"
                onClick={() => setActiveIndex(index)}
                aria-pressed={isActive}
                className={`w-full rounded-[1.2rem] px-5 py-5 text-left transition ${
                  isActive
                    ? "bg-[#398141] text-white shadow-lg shadow-[#398141]/20"
                    : "border border-[#398141]/20 bg-white text-slate-900 hover:border-[#398141]/40 hover:bg-[#398141]/5"
                }`}
              >
                <h3 className="text-2xl font-semibold leading-tight sm:text-[1.9rem]">
                  {item.title}
                </h3>
                {isActive ? (
                    <p className="mt-3 text-base leading-8 text-white/90 sm:text-lg">
                      {item.description}
                    </p>
                ) : null}
              </button>
            );
          })}
          </div>

          <div className="overflow-hidden rounded-[1.4rem] border border-[#398141]/20 bg-[linear-gradient(145deg,#f3fbf4_0%,#e8f5ea_100%)]">
            {activeImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={activeImage}
                alt={activeItem.title}
                className="h-full min-h-[240px] w-full object-cover sm:min-h-[320px]"
              />
            ) : (
              <div className="flex min-h-[240px] items-center justify-center px-4 text-center text-sm text-[#2f6a35] sm:min-h-[320px]">
                {activeItem?.title}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
