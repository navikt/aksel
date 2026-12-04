function canReceiveFocus(element: Element | null | undefined) {
  if (
    !(element instanceof HTMLElement) ||
    !element.isConnected ||
    element.hidden ||
    element.tabIndex < 0 ||
    element.matches(":disabled")
  ) {
    return false;
  }

  if (typeof element.checkVisibility === "function") {
    return element.checkVisibility({ visibilityProperty: true });
  }

  return getComputedStyle(element).display !== "none";
}

export { canReceiveFocus };
