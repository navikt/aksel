import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { debounce } from "./debounce";

describe("debounce", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.clearAllTimers();
    vi.useRealTimers();
  });

  test("waits until calls stop, then uses the latest arguments", () => {
    const callback = vi.fn();
    const debounced = debounce(callback, 100);

    debounced("first");
    vi.advanceTimersByTime(50);
    debounced("last");
    vi.advanceTimersByTime(99);
    expect(callback).not.toHaveBeenCalled();

    vi.advanceTimersByTime(1);
    expect(callback).toHaveBeenCalledExactlyOnceWith("last");
  });

  test("runs a leading call immediately without repeating it after the wait", () => {
    const callback = vi.fn();
    const debounced = debounce(callback, 100, true);

    debounced("first");
    expect(callback).toHaveBeenCalledExactlyOnceWith("first");

    vi.advanceTimersByTime(100);
    expect(callback).toHaveBeenCalledTimes(1);

    debounced("next");
    expect(callback).toHaveBeenCalledTimes(2);
    expect(callback).toHaveBeenLastCalledWith("next");

    vi.advanceTimersByTime(100);
    expect(callback).toHaveBeenCalledTimes(2);
  });

  test("runs again after the wait if more calls arrive", () => {
    const callback = vi.fn();
    const debounced = debounce(callback, 100, true);

    debounced("first");
    expect(callback).toHaveBeenCalledExactlyOnceWith("first");

    vi.advanceTimersByTime(50);
    debounced("second");
    vi.advanceTimersByTime(50);
    debounced("last");
    vi.advanceTimersByTime(99);
    expect(callback).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(1);
    expect(callback).toHaveBeenCalledTimes(2);
    expect(callback).toHaveBeenLastCalledWith("last");
  });

  test("clear cancels a pending callback", () => {
    const callback = vi.fn();
    const debounced = debounce(callback, 100);

    debounced();
    debounced.clear();

    vi.advanceTimersByTime(100);
    expect(callback).not.toHaveBeenCalled();
  });
});
