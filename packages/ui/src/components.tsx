import type { PropsWithChildren } from 'react';

// Thin local UI layer: replace these primitives with beui Pro when available.
export const Panel=({children}:PropsWithChildren)=><section>{children}</section>;
export const Badge=({children}:PropsWithChildren)=><b>{children}</b>;
