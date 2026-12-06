// Compatibility shim for third-party declarations referencing `ReactSVG` under @types/react 19.
// Type-only (emits no runtime code) and loaded via lib/cn.ts.
import type * as _react from 'react';

declare module 'react' {
  interface ReactSVG {
    [tag: string]: unknown;
  }
}
