"use client";

import { useState } from "react";
import { documentTypeSchema, quoteSchema, type QuoteInput, type QuoteItem } from "../schemas/quote";
import { calculateQuoteTotals } from "../services/calculate-totals";

const emptyItem = (): QuoteItem => ({
  description: "", category: "mano_de_obra", quantity: 1, unitPrice: 0,
});
const money = new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" });

export function QuoteEditor({ initial, onSave }: {
  initial?: QuoteInput;
  onSave: (quote: QuoteInput) => Promise<{ ok: boolean; message: string }>;
}) {
  const [quote, setQuote] = useState<QuoteInput>(initial ?? {
    documentType: "quote", clientName: "", clientEmail: "", clientPhone: "", clientAddress: "",
    notes: "", vatRate: 21, items: [emptyItem()],
  });
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const isWorkOrder = quote.documentType === "work_order";
  const totals = calculateQuoteTotals(quote.items, quote.vatRate);

  function updateItem(index: number, patch: Partial<QuoteItem>) {
    setQuote(current => ({
      ...current,
      items: current.items.map((item, i) => i === index ? { ...item, ...patch } : item),
    }));
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = quoteSchema.safeParse(quote);
    if (!parsed.success) {
      setMessage(parsed.error.issues.map(issue => issue.message).join(" "));
      return;
    }
    setPending(true);
    try {
      const result = await onSave(parsed.data);
      setMessage(result.message);
    } catch {
      setMessage("No se pudo guardar el presupuesto. Inténtalo de nuevo.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={save} className="grid gap-5">
      <label className="grid gap-1">
        Tipo de documento
        <select className="rounded-lg border p-3" value={quote.documentType}
          onChange={event => {
            const parsed = documentTypeSchema.safeParse(event.target.value);
            if (parsed.success) setQuote({ ...quote, documentType: parsed.data });
          }}>
          <option value="quote">Presupuesto</option>
          <option value="work_order">Parte de trabajo</option>
        </select>
      </label>
      <fieldset className="grid gap-3 rounded-xl bg-white p-4">
        <legend className="font-bold">Datos del cliente</legend>
        {([
          ["clientName", "Nombre"], ["clientEmail", "Correo electrónico"],
          ["clientPhone", "Teléfono"], ["clientAddress", "Dirección"],
        ] as const).map(([field, label]) => (
          <label key={field} className="grid gap-1">
            {label}
            <input className="rounded-lg border p-3" value={quote[field] ?? ""}
              onChange={event => setQuote({ ...quote, [field]: event.target.value })} />
          </label>
        ))}
      </fieldset>
      {isWorkOrder && (
        <fieldset className="grid gap-3 rounded-xl bg-white p-4">
          <legend className="font-bold">Datos de intervención</legend>
          <label className="grid gap-1">Fecha de intervención
            <input type="date" className="rounded-lg border p-3" value={quote.interventionDate ?? ""}
              onChange={event => setQuote({ ...quote, interventionDate: event.target.value })} />
          </label>
          <label className="grid gap-1">Técnico / operario
            <input className="rounded-lg border p-3" value={quote.technician ?? ""}
              onChange={event => setQuote({ ...quote, technician: event.target.value })} />
          </label>
        </fieldset>
      )}
      <h2 className="text-lg font-bold">
        {isWorkOrder ? "Trabajos realizados / materiales empleados" : "Conceptos del presupuesto"}
      </h2>
      {quote.items.map((item, index) => (
        <fieldset key={index} className="grid gap-3 rounded-xl bg-white p-4">
          <legend className="font-bold">Línea {index + 1}</legend>
          <label className="grid gap-1">Descripción
            <input className="rounded-lg border p-3" value={item.description}
              onChange={event => updateItem(index, { description: event.target.value })} />
          </label>
          <label className="grid gap-1">Categoría
            <select className="rounded-lg border p-3" value={item.category}
              onChange={event => {
                const category = event.target.value as QuoteItem["category"];
                updateItem(index, { category });
              }}>
              <option value="mano_de_obra">Mano de obra</option>
              <option value="material">Material</option>
              <option value="desplazamiento">Desplazamiento</option>
              <option value="otro">Otro</option>
            </select>
          </label>
          {([
            ["quantity", isWorkOrder ? "Horas o unidades" : "Cantidad"], ["unitPrice", isWorkOrder ? "Precio unitario (€), opcional" : "Precio unitario (€)"],
          ] as const).map(([field, label]) => (
            <label key={field} className="grid gap-1">{label}
              <input className="rounded-lg border p-3" type="number" step="any"
                min={field === "quantity" ? 0.000001 : 0} value={Number.isFinite(item[field]) ? item[field] : ""}
                onChange={event => updateItem(index, {
                  [field]: isWorkOrder && field === "unitPrice" && event.target.value === ""
                    ? 0 : event.target.valueAsNumber,
                })} />
            </label>
          ))}
          <button type="button" disabled={quote.items.length === 1}
            className="min-h-12 text-red-700 disabled:opacity-40"
            onClick={() => setQuote({ ...quote, items: quote.items.filter((_, i) => i !== index) })}>
            Eliminar línea
          </button>
        </fieldset>
      ))}
      <button type="button" className="min-h-12 rounded-lg border"
        onClick={() => setQuote({ ...quote, items: [...quote.items, emptyItem()] })}>Añadir línea</button>
      <label className={isWorkOrder ? "grid gap-2 rounded-xl bg-white p-4 font-semibold" : "grid gap-1"}>
        {isWorkOrder ? "Observaciones técnicas / incidencias" : "Condiciones y observaciones"}
        <textarea className="rounded-lg border p-3" rows={isWorkOrder ? 6 : 3} value={quote.notes ?? ""}
          onChange={event => setQuote({ ...quote, notes: event.target.value })} />
      </label>
      {(!isWorkOrder || totals.total !== 0) && <>
      <label className="grid gap-1">IVA
        <select className="rounded-lg border p-3" value={quote.vatRate}
          onChange={event => setQuote({ ...quote, vatRate: event.target.value === "10" ? 10 : 21 })}>
          <option value="21">21 %</option><option value="10">10 %</option>
        </select>
      </label>
      <dl className="grid gap-1 rounded-xl bg-white p-4">
        <div>Base imponible {money.format(totals.subtotal)}</div>
        <div>IVA {money.format(totals.vatAmount)}</div>
        <div className="font-bold">Total {money.format(totals.total)}</div>
      </dl>
      </>}
      <button disabled={pending} className="min-h-12 rounded-lg bg-blue-600 text-white" type="submit">
        {pending ? "Guardando…" : quote.documentType === "work_order" ? "Guardar parte" : "Guardar presupuesto"}
      </button>
      <p role="status">{message}</p>
    </form>
  );
}
