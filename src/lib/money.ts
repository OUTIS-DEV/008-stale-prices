/** '14.50' or '£14.5' → 1450 pence; anything else → null. */
export function parsePounds(input: string): number | null {
  const match = /^\s*£?\s*(\d{1,4})(?:\.(\d{1,2}))?\s*$/.exec(input);
  if (!match) return null;
  return Number(match[1]) * 100 + Number((match[2] ?? '0').padEnd(2, '0'));
}

export function formatPence(pence: number): string {
  return new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }).format(pence / 100);
}
