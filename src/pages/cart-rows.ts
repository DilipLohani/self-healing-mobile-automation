/** A cart row as shown on screen; `price` is missing while it is cut off below the list. */
export interface CartRow {
  name: string;
  price?: string;
}

/** Name and price nodes in screen order → rows. A price without its name (cut off above) is ignored. */
export function toRows(nodes: { id: string; text: string }[]): CartRow[] {
  const rows: CartRow[] = [];
  let open: CartRow | undefined;
  for (const { id, text } of nodes) {
    if (id.endsWith('/productName')) {
      open = { name: text.trim() };
      rows.push(open);
    } else if (open) {
      open.price = text;
      open = undefined;
    }
  }
  return rows;
}

/**
 * Adds the rows seen after a scroll to the rows seen so far. The screens are joined where the end of one
 * matches the start of the next, not by name, so a product listed twice is still reported twice.
 */
export function mergeRows(seen: CartRow[], screen: CartRow[]): CartRow[] {
  let overlap = Math.min(seen.length, screen.length);
  while (overlap > 0 && !screen.slice(0, overlap).every((r, i) => r.name === seen[seen.length - overlap + i]!.name)) overlap--;
  const start = seen.length - overlap;
  return [
    ...seen.slice(0, start),
    ...screen.map((r, i) => {
      const price = seen[start + i]?.price ?? r.price;
      return price === undefined ? { name: r.name } : { name: r.name, price };
    }),
  ];
}
