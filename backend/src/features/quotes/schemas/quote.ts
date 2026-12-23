import { z } from "zod";

export const quoteItemSchema = z.object({
  description: z.string().trim().min(1, "Indica una descripción."),
  category: z.enum(["mano_de_obra", "material", "desplazamiento", "otro"]),
  quantity: z.number().finite().positive("La cantidad debe ser mayor que cero."),
  unitPrice: z.number().finite().min(0, "El precio no puede ser negativo."),
});

export const documentTypeSchema = z.enum(["quote", "work_order"], {
  error: "Selecciona un tipo de documento válido.",
});

export const quoteSchema = z.object({
  documentType: documentTypeSchema,
  clientName: z.string().trim().min(1, "Indica el nombre del cliente."),
  clientEmail: z.union([z.email("Introduce un correo válido."), z.literal("")]).optional(),
  clientPhone: z.string().trim().optional(),
  clientAddress: z.string().trim().optional(),
  notes: z.string().trim().optional(),
  interventionDate: z.union([z.iso.date("Introduce una fecha válida."), z.literal("")]).optional(),
  technician: z.string().trim().optional(),
  vatRate: z.union([z.literal(21), z.literal(10)]),
  items: z.array(quoteItemSchema).min(1, "Añade al menos una línea."),
});

export type QuoteItem = z.infer<typeof quoteItemSchema>;
export type QuoteInput = z.infer<typeof quoteSchema>;
export type DocumentType = z.infer<typeof documentTypeSchema>;
export const workOrderSchema = quoteSchema.extend({ documentType: z.literal("work_order") });
