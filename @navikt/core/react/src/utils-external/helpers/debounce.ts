"use client";

import { Timeout } from "../../utils/hooks/useTimeout";

// originally adopted from MUI https://github.com/mui/material-ui/blob/master/packages/mui-utils/src/debounce.js
function debounce<T extends unknown[]>(
  func: (...args: T) => void,
  wait = 166,
  leading = false,
) {
  const timeout = new Timeout();
  function debounced(this: any, ...args: T) {
    const callImmediately = leading && !timeout.isStarted();

    timeout.start(wait, () => {
      if (!callImmediately) {
        func.apply(this, args);
      }
    });

    if (callImmediately) {
      func.apply(this, args);
    }
  }

  debounced.clear = timeout.clear;

  return debounced;
}

export { debounce };
