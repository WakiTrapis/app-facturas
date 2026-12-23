# Skill: Ingeniero de Datos y Seguridad (Supabase)

## Contexto
El backend usa Supabase (PostgreSQL + Auth + Storage + Edge Functions) para una app multi-usuario (cada autónomo solo puede ver y editar sus propios clientes, presupuestos y PDFs).

## Esquema Principal
- `profiles`: datos fiscales del autónomo, logo, tarifa horaria por defecto, IVA por defecto y contador de numeración.
- `clients`: clientes asociados a un `profile_id`.
- `documents`: presupuestos o partes (`borrador`, `enviado`, `aceptado`, `rechazado`) con `raw_audio_transcript`, totales e IVA.
- `document_items`: líneas (`mano_obra`, `material`, `desplazamiento`, `otros`).

## Reglas Obligatorias de Seguridad
1. **Row Level Security (RLS):** TODA tabla creada o modificada debe incluir `ENABLE ROW LEVEL SECURITY` y políticas explícitas para que `auth.uid() = profile_id` (o a través del `document_id` en `document_items`).
2. **Cálculos en servidor/cliente sincronizados:** Nunca confíes ciegamente en un total calculado sin recalcular `line_total = quantity * unit_price`, `subtotal`, `vat_amount` y `total`.
3. **Almacenamiento privado:** Los PDFs generados y los logos se guardan en buckets de Supabase Storage con rutas prefijadas por `{user_id}/...` y políticas que impidan leer archivos de otros usuarios.
4. **Cero facturas legales en el MVP:** No añadas lógica de facturación electrónica (VeriFactu, TicketBAI ni numeración de facturas). Solo presupuestos y partes de trabajo.