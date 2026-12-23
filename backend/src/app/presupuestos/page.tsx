"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase/client";
import { QuoteEditor } from "@/features/quotes/components/quote-editor";
import { VoiceCapture } from "@/features/voice/components/voice-capture";
import { calculateQuoteTotals } from "@/features/quotes/services/calculate-totals";
import { documentTypeSchema, type DocumentType, type QuoteInput, type QuoteItem } from "@/features/quotes/schemas/quote";

type QuoteRow = {
  id: string;
  doc_type: DocumentType | null;
  intervention_date: string | null;
  technician: string | null;
  client_name: string;
  client_email: string | null;
  client_phone: string | null;
  client_address: string | null;
  notes: string | null;
  vat_rate: number;
  subtotal: number;
  vat_amount: number;
  total: number;
  updated_at: string;
};

type QuoteItemRow = {
  description: string;
  category: QuoteItem["category"];
  quantity: number;
  unit_price: number;
  sort_order: number;
};

const money = new Intl.NumberFormat("es-ES", {
  style: "currency",
  currency: "EUR",
});

const emptyQuote = (vatRate: 21 | 10): QuoteInput => ({
  documentType: "quote",
  clientName: "",
  clientEmail: "",
  clientPhone: "",
  clientAddress: "",
  notes: "",
  vatRate,
  items: [
    {
      description: "",
      category: "mano_de_obra",
      quantity: 1,
      unitPrice: 0,
    },
  ],
});

export default function PresupuestosPage() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [defaultVat, setDefaultVat] = useState<21 | 10>(21);
  const [quotes, setQuotes] = useState<QuoteRow[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editorInitial, setEditorInitial] = useState<QuoteInput | null>(null);
  const [editorKey, setEditorKey] = useState(0);
  const [error, setError] = useState("");

  async function fetchQuotes(userId: string) {
    const { data, error: fetchError } = await supabase
      .from("quotes")
      .select(
        "id, doc_type, intervention_date, technician, client_name, client_email, client_phone, client_address, notes, vat_rate, subtotal, vat_amount, total, updated_at"
      )
      .eq("user_id", userId)
      .order("updated_at", { ascending: false });

    if (fetchError) {
      setError(`Error al cargar presupuestos: ${fetchError.message}`);
      return;
    }
    setQuotes((data ?? []) as QuoteRow[]);
  }

  useEffect(() => {
    async function init() {
      const { data: authData } = await supabase.auth.getUser();
      const currentUser = authData.user ?? null;
      setUser(currentUser);

      if (currentUser) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("vat_rate")
          .eq("id", currentUser.id)
          .maybeSingle();

        if (profile?.vat_rate === 10 || profile?.vat_rate === 21) {
          setDefaultVat(profile.vat_rate);
        }

        await fetchQuotes(currentUser.id);
      }

      setLoading(false);
    }

    init();
  }, []);

  function startNewQuote() {
    setError("");
    setEditingId(null);
    setEditorInitial(emptyQuote(defaultVat));
    setEditorKey(key => key + 1);
  }

  async function openQuote(row: QuoteRow) {
    setError("");
    const { data: items, error: itemsError } = await supabase
      .from("quote_items")
      .select("description, category, quantity, unit_price, sort_order")
      .eq("quote_id", row.id)
      .order("sort_order", { ascending: true });

    if (itemsError) {
      setError(`Error al cargar las líneas: ${itemsError.message}`);
      return;
    }

    const mappedItems: QuoteItem[] = ((items ?? []) as QuoteItemRow[]).map(
      (item) => ({
        description: item.description,
        category: item.category,
        quantity: Number(item.quantity),
        unitPrice: Number(item.unit_price),
      })
    );

    setEditingId(row.id);
    setEditorInitial({
      documentType: documentTypeSchema.catch("quote").parse(row.doc_type),
      interventionDate: row.intervention_date ?? "",
      technician: row.technician ?? "",
      clientName: row.client_name,
      clientEmail: row.client_email ?? "",
      clientPhone: row.client_phone ?? "",
      clientAddress: row.client_address ?? "",
      notes: row.notes ?? "",
      vatRate: row.vat_rate === 10 ? 10 : 21,
      items:
        mappedItems.length > 0
          ? mappedItems
          : emptyQuote(row.vat_rate === 10 ? 10 : 21).items,
    });
    setEditorKey(key => key + 1);
  }

  async function handleSave(
    quote: QuoteInput
  ): Promise<{ ok: boolean; message: string }> {
    if (!user) {
      return { ok: false, message: "Debes iniciar sesión para guardar." };
    }

    const totals = calculateQuoteTotals(quote.items, quote.vatRate);
    const quotePayload = {
      user_id: user.id,
      doc_type: quote.documentType,
      intervention_date: quote.documentType === "work_order" ? quote.interventionDate || null : null,
      technician: quote.documentType === "work_order" ? quote.technician || null : null,
      client_name: quote.clientName,
      client_email: quote.clientEmail ?? "",
      client_phone: quote.clientPhone ?? "",
      client_address: quote.clientAddress ?? "",
      notes: quote.notes ?? "",
      vat_rate: quote.vatRate,
      subtotal: totals.subtotal,
      vat_amount: totals.vatAmount,
      total: totals.total,
      updated_at: new Date().toISOString(),
    };

    let quoteId = editingId;

    if (quoteId) {
      const { error: updateError } = await supabase
        .from("quotes")
        .update(quotePayload)
        .eq("id", quoteId)
        .eq("user_id", user.id);

      if (updateError) {
        return {
          ok: false,
          message: `Error al actualizar: ${updateError.message}`,
        };
      }

      await supabase
        .from("quote_items")
        .delete()
        .eq("quote_id", quoteId)
        .eq("user_id", user.id);
    } else {
      const { data: inserted, error: insertError } = await supabase
        .from("quotes")
        .insert(quotePayload)
        .select("id")
        .single();

      if (insertError || !inserted) {
        return {
          ok: false,
          message: `Error al crear: ${insertError?.message ?? "sin respuesta"}`,
        };
      }

      quoteId = inserted.id;
      setEditingId(quoteId);
    }

    const itemsPayload = quote.items.map((item, index) => ({
      quote_id: quoteId,
      user_id: user.id,
      description: item.description,
      category: item.category,
      quantity: item.quantity,
      unit_price: item.unitPrice,
      line_total: Math.round(item.quantity * item.unitPrice * 100) / 100,
      sort_order: index,
    }));

    const { error: itemsError } = await supabase
      .from("quote_items")
      .insert(itemsPayload);

    if (itemsError) {
      return {
        ok: false,
        message: `Presupuesto creado, pero fallaron las líneas: ${itemsError.message}`,
      };
    }

    await fetchQuotes(user.id);
      return { ok: true, message: "Documento guardado correctamente." };
  }

  if (loading) {
    return (
      <main className="mx-auto max-w-xl p-4">
        <p className="text-slate-600">Cargando presupuestos...</p>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="mx-auto grid max-w-xl gap-4 p-4">
        <h1 className="text-2xl font-bold">Presupuestos</h1>
        <p>Inicia sesión desde tu perfil para gestionar tus presupuestos.</p>
        <Link
          href="/"
          className="inline-flex min-h-12 items-center justify-center rounded-lg bg-blue-600 px-4 font-semibold text-white"
        >
          Ir a perfil / iniciar sesión
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto grid max-w-xl gap-5 p-4">
      <header className="flex items-center justify-between gap-2">
        <h1 className="text-2xl font-bold">Presupuestos</h1>
        <Link href="/" className="text-sm text-blue-600 underline">
          Volver al perfil
        </Link>
      </header>

      {error && <p className="text-sm text-red-700">{error}</p>}

      {editorInitial ? (
        <section className="grid gap-4">
          <button
            type="button"
            onClick={() => {
              setEditorInitial(null);
              setEditingId(null);
            }}
            className="justify-self-start text-sm text-blue-600 underline"
          >
            ← Volver al listado
          </button>
          <QuoteEditor
            key={editorKey}
            initial={editorInitial}
            onSave={handleSave}
          />
        </section>
      ) : (
        <section className="grid gap-4">
          <VoiceCapture />
          <button
            type="button"
            onClick={startNewQuote}
            className="min-h-12 rounded-lg bg-blue-600 px-4 font-semibold text-white"
          >
            + Nuevo documento
          </button>

          {quotes.length === 0 ? (
            <p className="text-slate-600">
              Aún no tienes presupuestos guardados.
            </p>
          ) : (
            <ul className="grid gap-3">
              {quotes.map((row) => (
                <li
                  key={row.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4"
                >
                  <div>
                    <span className={row.doc_type === "work_order"
                      ? "rounded-full bg-emerald-100 px-2 py-1 text-xs font-semibold text-emerald-800"
                      : "rounded-full bg-blue-100 px-2 py-1 text-xs font-semibold text-blue-800"}>
                      {row.doc_type === "work_order" ? "Parte" : "Presupuesto"}
                    </span>
                    <p className="font-semibold">{row.client_name}</p>
                    <p className="text-sm text-slate-600">
                      {row.doc_type === "work_order" && Number(row.total) === 0
                        ? "Parte sin valorar"
                        : `Total: ${money.format(Number(row.total))} (IVA ${row.vat_rate}%)`}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openQuote(row)}
                    className="min-h-10 rounded-lg border border-blue-600 px-3 text-sm font-medium text-blue-600"
                  >
                    Abrir
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </main>
  );
}
