import { z } from "zod";

export const quoteItemSchema = z.object({
  description: z.string().trim().min(1, "Indica una descripción."),
  category: z.enum(["mano_de_obra", "material", "desplazamiento", "otro"]),
  quantity: z.number().finite().positive("La cantidad debe ser mayor que cero."),
  unitPrice: z.number().finite().min(0, "El precio no puede ser negativo."),
});

export const quoteSchema = z.object({
  clientName: z.string().trim().min(1, "Indica el nombre del cliente."),
  clientEmail: z.union([z.email("Introduce un correo válido."), z.literal("")]).optional(),
  clientPhone: z.string().trim().optional(),
  clientAddress: z.string().trim().optional(),
  notes: z.string().trim().optional(),
  vatRate: z.union([z.literal(21), z.literal(10)]),
  items: z.array(quoteItemSchema).min(1, "Añade al menos una línea."),
});

export type QuoteItem = z.infer<typeof quoteItemSchema>;
export type QuoteInput = z.infer<typeof quoteSchema>;
