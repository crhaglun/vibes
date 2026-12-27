/** Wraps a function so that its result is reused for `ttl` milliseconds. */
export function cached<T>(ttl: number, load: () => T): () => T {
  let value: T;
  let expires = 0;

  return () => {
    if (Date.now() >= expires) {
      value = load();
      expires = Date.now() + ttl;
    }
    return value;
  };
}
