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
    <section className="bg-muted px-6 py-16 text-foreground sm:py-20">
      <div className="mx-auto w-full max-w-7xl">
        <div className="mb-8 max-w-3xl text-center lg:text-left">
          <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {heading}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-foreground/60 sm:text-base">
            {sectionDescription}
          </p>
        </div>

        <div className="grid w-full gap-5 lg:grid-cols-[1.05fr_1fr]">
          <div className="space-y-2">
            {normalizedItems.map((item, index) => {
              const isActive = index === safeActiveIndex;

              return (
                <button
                  key={`${item.title}-${index}`}
                  type="button"
                onClick={() => setActiveIndex(index)}
                aria-pressed={isActive}
                className={`w-full rounded-xl px-5 py-4 text-left transition ${
                  isActive
                    ? "bg-primary text-white"
                    : "border border-border bg-background text-foreground hover:border-primary/30 hover:bg-primary-light"
                }`}
              >
                <h3 className="text-lg font-semibold leading-tight sm:text-xl">
                  {item.title}
                </h3>
                {isActive ? (
                    <p className="mt-2 text-sm leading-relaxed text-white/85 sm:text-base">
                      {item.description}
                    </p>
                ) : null}
              </button>
            );
          })}
          </div>

          <div className="overflow-hidden rounded-2xl border border-border bg-primary-light">
            {activeImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={activeImage}
                alt={activeItem.title}
                className="h-full min-h-[240px] w-full object-cover sm:min-h-[320px]"
              />
            ) : (
              <div className="flex min-h-[240px] items-center justify-center px-4 text-center text-sm text-primary sm:min-h-[320px]">
                {activeItem?.title}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
