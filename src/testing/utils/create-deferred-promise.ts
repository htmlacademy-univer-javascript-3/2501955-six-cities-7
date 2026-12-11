type DeferredPromise<TValue> = {
  promise: Promise<TValue>;
  resolve: (value: TValue) => void;
};

export function createDeferredPromise<TValue>(): DeferredPromise<TValue> {
  let resolve: ((value: TValue) => void) | undefined;
  const promise: Promise<TValue> = new Promise((resolvePromise) => {
    resolve = resolvePromise;
  });

  if (resolve === undefined) {
    throw new Error('The promise resolver is not initialized');
  }

  return { promise, resolve };
}
