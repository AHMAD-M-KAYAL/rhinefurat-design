const PLACEHOLDER_CHILD_KEYS = ["el1", "el2", "el3"];
const PLACEHOLDER_CHILDREN = PLACEHOLDER_CHILD_KEYS.map((key) => ({
  key,
  slug: key,
}));

function toPathSegment(value) {
  if (value === null || value === undefined) {
    return "";
  }

  const raw = String(value).trim();
  if (!raw) {
    return "";
  }

  return encodeURIComponent(raw);
}

function buildHref(locale, path) {
  const localePrefix = locale ? `/${locale}` : "";
  return `${localePrefix}/${path}`.replace(/\/{2,}/g, "/");
}

function buildChildHref(locale, section, child) {
  const childKey =
    child?.slug ?? child?.id ?? child?.key ?? child?.title ?? child?.name;
  const segment = toPathSegment(childKey);
  return segment ? buildHref(locale, `${section}/${segment}`) : buildHref(locale, section);
}

export function buildNavItems(
  locale,
  expertiseChildren = [],
  serviceChildren = []
) {
  return [
    {
      key: "services",
      href: buildHref(locale, "services"),
      children: serviceChildren.length
        ? serviceChildren.map((child) => ({
            ...child,
            href: buildChildHref(locale, "services", child),
          }))
        : null,
    },
    {
      key: "expertise",
      href: buildHref(locale, "expertise"),
      children: expertiseChildren.length
        ? expertiseChildren.map((child) => ({
            ...child,
            href: buildChildHref(locale, "expertise", child),
          }))
        : null,
    },
    {
      key: "about",
      href: buildHref(locale, "about"),
      children: PLACEHOLDER_CHILDREN.map((child) => ({
        ...child,
        href: buildChildHref(locale, "about", child),
      })),
    },
    {
      key: "resources",
      href: buildHref(locale, "resources"),
      children: PLACEHOLDER_CHILDREN.map((child) => ({
        ...child,
        href: buildChildHref(locale, "resources", child),
      })),
    },
    { key: "careers", href: buildHref(locale, "careers") },
  ];
}
