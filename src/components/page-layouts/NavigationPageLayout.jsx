import SharedLayout from "@/components/site-layout/SharedLayout";

export default function NavigationPageLayout({ hero, title, body, children }) {
  return (
    <SharedLayout hero={hero}>
      <section className="relative bg-background text-foreground">
        <div className="mx-auto w-full max-w-7xl px-6 py-20 sm:py-28">
          <div className="max-w-3xl space-y-5">
            {title ? (
              <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                {title}
              </h2>
            ) : null}
            {body ? (
              <p className="text-base leading-relaxed text-foreground/60">{body}</p>
            ) : null}
            {children}
          </div>
        </div>
      </section>
    </SharedLayout>
  );
}

