export type AISuggestion = { accountId: string; confidence: number; reason: string };

const keywordMap: Record<string, { accountId: string; weight: number }[]> = {
  sale: [{ accountId: 'revenue', weight: 1 }],
  revenue: [{ accountId: 'revenue', weight: 1 }],
  gst: [{ accountId: 'tax', weight: 1 }],
  tax: [{ accountId: 'tax', weight: 1 }],
  inventory: [{ accountId: 'inventory', weight: 1 }],
  purchase: [{ accountId: 'purchase', weight: 1 }],
  expense: [{ accountId: 'expense', weight: 1 }],
  rent: [{ accountId: 'expense', weight: 1 }],
  cash: [{ accountId: 'cash', weight: 1 }],
  bank: [{ accountId: 'bank', weight: 1 }],
};

export function suggestAccounts(naturalText: string): AISuggestion[] {
  const text = naturalText.toLowerCase();
  const scores: Record<string, number> = {};
  const hits: Record<string, string[]> = {};
  const words = text.split(/[^a-z0-9]+/).filter(Boolean);
  for (const w of words) {
    const items = keywordMap[w];
    if (items) {
      for (const it of items) {
        scores[it.accountId] = (scores[it.accountId] ?? 0) + it.weight;
        if (!hits[it.accountId]) hits[it.accountId] = [];
        hits[it.accountId].push(w);
      }
    }
  }
  const suggestions = Object.entries(scores)
    .map(([accountId, score]) => ({ accountId, confidence: Math.min(1, score / 3), reason: `keywords: ${Array.from(new Set(hits[accountId])).join(', ')}` }))
    .sort((a, b) => b.confidence - a.confidence)
    .slice(0, 3);
  return suggestions;
}
