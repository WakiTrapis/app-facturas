import type { QuoteItem } from "../schemas/quote";

function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function calculateQuoteTotals(items: readonly QuoteItem[], vatRate: 10 | 21) {
  const subtotal = roundMoney(items.reduce(
    (sum, item) => sum + roundMoney(item.quantity * item.unitPrice), 0,
  ));
  const vatAmount = roundMoney(subtotal * vatRate / 100);
  return { subtotal, vatAmount, total: roundMoney(subtotal + vatAmount) };
}
