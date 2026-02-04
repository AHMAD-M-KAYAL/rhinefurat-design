import SharedLayout from "@/components/site-layout/SharedLayout";

export default function NavigationPageLayout({ hero, title, body, children }) {
  return (
    <SharedLayout hero={hero}>
      <section className="relative bg-white text-slate-900">
        <div className="mx-auto w-full max-w-6xl px-5 py-16 sm:py-20">
          <div className="max-w-3xl space-y-6">
            {title ? (
              <h2 className="text-2xl font-semibold tracking-tight text-slate-800 sm:text-3xl">
                {title}
              </h2>
            ) : null}
            {body ? (
              <p className="text-base leading-7 text-slate-600">{body}</p>
            ) : null}
            {children}
          </div>
        </div>
      </section>
    </SharedLayout>
  );
}

