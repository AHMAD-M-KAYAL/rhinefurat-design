const PLACEHOLDER_CHILD_KEYS = ["el1", "el2", "el3"];
const PLACEHOLDER_CHILDREN = PLACEHOLDER_CHILD_KEYS.map((key) => ({ key }));

export function buildNavItems(expertiseChildren = []) {
  return [
    {
      key: "services",
      children: PLACEHOLDER_CHILDREN,
    },
    {
      key: "expertise",
      children: expertiseChildren.length ? expertiseChildren : null,
    },
    {
      key: "about",
      children: PLACEHOLDER_CHILDREN,
    },
    {
      key: "resources",
      children: PLACEHOLDER_CHILDREN,
    },
    { key: "careers" },
  ];
}