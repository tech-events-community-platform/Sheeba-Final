import React from 'react';

export const lazyPage = <
  T extends Record<K, React.ComponentType<any>>,
  K extends keyof T
>(
  loader: () => Promise<T>,
  exportName: K
) => React.lazy(() => loader().then((mod) => ({ default: mod[exportName] })));
