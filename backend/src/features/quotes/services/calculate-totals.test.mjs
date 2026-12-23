import test from "node:test";
import assert from "node:assert/strict";
import { calculateQuoteTotals } from "./calculate-totals.ts";

test("calcula base, IVA y total con dos decimales", () => {
  const items = [
    { description: "Horas", category: "mano_de_obra", quantity: 2, unitPrice: 45 },
    { description: "Material", category: "material", quantity: 3, unitPrice: 12.35 },
  ];
  assert.deepEqual(calculateQuoteTotals(items, 21), {
    subtotal: 127.05, vatAmount: 26.68, total: 153.73,
  });
  assert.deepEqual(calculateQuoteTotals(items, 10), {
    subtotal: 127.05, vatAmount: 12.71, total: 139.76,
  });
});
