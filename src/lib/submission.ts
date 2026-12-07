/** Keep the exact request snapshot for unchanged retries, including timestamps and attribution. */
export function createSubmissionMemory<T>() {
  let current: { signature: string; payload: T } | undefined;
  return {
    get(signature: string, build: () => T): T {
      if (!current || current.signature !== signature)
        current = { signature, payload: build() };
      return current.payload;
    },
    clear() {
      current = undefined;
    },
  };
}
