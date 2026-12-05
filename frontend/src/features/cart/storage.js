export const MAX_QUANTITY = 999;

export function parseCart(raw) {
  try {
    const entries = JSON.parse(raw);
    if (!Array.isArray(entries)) return [];
    const quantities = new Map();
    for (const entry of entries) {
      if (!Number.isSafeInteger(entry?.productId) || entry.productId < 1
        || !Number.isSafeInteger(entry.quantity) || entry.quantity < 1) continue;
      const quantity = Math.min(MAX_QUANTITY, (quantities.get(entry.productId) ?? 0) + entry.quantity);
      quantities.set(entry.productId, quantity);
    }
    return [...quantities].map(([productId, quantity]) => ({ productId, quantity }));
  } catch {
    return [];
  }
}
