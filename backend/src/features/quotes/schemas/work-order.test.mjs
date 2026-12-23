import test from "node:test";
import assert from "node:assert/strict";
import { workOrderSchema } from "./quote.ts";

const valid = {
  documentType: "work_order",
  clientName: "Cliente",
  vatRate: 21,
  notes: "Trabajo realizado",
  items: [{ description: "Reparación", category: "mano_de_obra", quantity: 2, unitPrice: 45 }],
};

test("acepta un parte con conceptos y observaciones", () => {
  assert.equal(workOrderSchema.safeParse(valid).success, true);
});

test("rechaza presupuesto, cliente vacío y cantidades inválidas", () => {
  assert.equal(workOrderSchema.safeParse({ ...valid, documentType: "quote" }).success, false);
  assert.equal(workOrderSchema.safeParse({ ...valid, clientName: "" }).success, false);
  assert.equal(workOrderSchema.safeParse({ ...valid, items: [{ ...valid.items[0], quantity: 0 }] }).success, false);
  assert.equal(workOrderSchema.safeParse({ ...valid, items: [] }).success, false);
});
