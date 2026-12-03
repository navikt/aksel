/**
 * Collects all enclosing ShadowRoots for the given elements (walking up nested shadow trees).
 */
function getShadowRoots(
  elements: (Element | null | undefined)[],
): ShadowRoot[] {
  const roots = new Set<ShadowRoot>();

  for (const element of elements) {
    const view = element?.ownerDocument.defaultView;
    if (!view) {
      continue;
    }
    let root = element.getRootNode();
    while (root instanceof view.ShadowRoot && !roots.has(root)) {
      roots.add(root);
      root = root.host.getRootNode();
    }
  }

  return Array.from(roots);
}

export { getShadowRoots };
