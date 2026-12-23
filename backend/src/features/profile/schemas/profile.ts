import { z } from "zod";

export const profileSchema = z.object({
  businessName: z.string().trim().min(1, "Indica el nombre profesional."),
  taxId: z.string().trim().min(1, "Indica el NIF o CIF."),
  phone: z.string().trim().min(1, "Indica el teléfono."),
  email: z.email("Introduce un correo válido."),
  address: z.string().trim().min(1, "Indica la dirección."),
  hourlyRate: z.number().finite().min(0, "La tarifa debe ser positiva."),
  travelCost: z.number().finite().min(0, "El coste debe ser positivo."),
  vatRate: z.number().refine(value => [10, 21].includes(value), "Selecciona un IVA válido."),
});

export type ProfileInput = z.infer<typeof profileSchema>;
