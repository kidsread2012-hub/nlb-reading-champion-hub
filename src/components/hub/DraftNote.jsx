import React from 'react';
import { PlaceholderNote } from './common';

/** Shown while any of the items on a page still has status "draft". */
export default function DraftNote({ items, children }) {
  if (!items.some((item) => item.status === 'draft')) return null;
  return <PlaceholderNote>{children}</PlaceholderNote>;
}
