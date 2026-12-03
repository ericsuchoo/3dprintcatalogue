// One viewport observer and at most four admitted deferred images per page.
// Initial priority images bypass the queue; no network requests are made by the queue itself.
export function createImageQueue(limit = 4, makeObserver = (cb: IntersectionObserverCallback) => new IntersectionObserver(cb, {rootMargin:'320px 160px', threshold:0})) {
  type Entry = { start: () => void; near: boolean; running: boolean };
  const entries = new Map<Element, Entry>();
  let active = 0;
  const drain = () => {
    for (const entry of entries.values()) {
      if (active >= limit) break;
      if (!entry.near || entry.running) continue;
      entry.running = true;
      active++;
      entry.start();
    }
  };
  const observer = makeObserver(records => {
    for (const record of records) {
      const entry = entries.get(record.target);
      if (entry) entry.near = record.isIntersecting;
    }
    drain();
  });
  const finish = (element: Element) => {
    const entry = entries.get(element);
    if (!entry) return;
    entries.delete(element);
    observer.unobserve(element);
    if (entry.running) active--;
    drain();
  };
  return {
    watch(element: Element, start: () => void) {
      if (entries.has(element)) return () => finish(element);
      entries.set(element, {start, near:false, running:false});
      observer.observe(element);
      return () => finish(element);
    },
    finish,
  };
}
let queue: ReturnType<typeof createImageQueue> | undefined;
export function watchImage(element: Element, start: () => void) {
  queue ??= createImageQueue();
  return queue.watch(element,start);
}
