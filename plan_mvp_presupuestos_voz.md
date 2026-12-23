# Plan Técnico y de Producto (MVP): Presupuestos y Partes por Voz para Gremios

> **Concepto:** Una aplicación móvil (PWA) minimalista para fontaneros, electricistas, cerrajeros y técnicos de clima que convierte una nota de voz en un **presupuesto o parte de trabajo en PDF** listo para enviar por WhatsApp en 10 segundos.

---

## 1. Funcionalidades del MVP (Ni una más, ni una menos)

El objetivo del MVP es resolver una sola fricción de forma impecable, evitando caer en la trampa de crear un ERP o programa de contabilidad completo:

1. **Onboarding rápido (Configuración de identidad):**
   - Subida de logo, nombre comercial o del autónomo, NIF/CIF, teléfono, email y dirección.
   - Tarifa horaria por defecto (ej. `45,00 €/h`), coste de desplazamiento opcional y tipo de IVA por defecto (`21%` o `10%` reducido para reformas de vivienda).
2. **Botón central de "Hablar" (Grabación de audio):**
   - Interacción tipo WhatsApp: mantener pulsado para dictar el trabajo, materiales, horas y datos del cliente desde la furgoneta o saliendo del domicilio.
3. **Procesamiento con IA (De caos a orden):**
   - Transcripción automática del audio + extracción estructurada de conceptos, cantidades, precios unitarios y datos del cliente.
4. **Pantalla de revisión y edición rápida:**
   - Tarjetas limpias y botones grandes (pensados para usarse con una sola mano).
   - Permite corregir importes, cantidades o descripciones antes de generar el documento final, especialmente si algún campo quedó sin precio.
5. **Generación de PDF y envío por WhatsApp:**
   - Creación al instante de un PDF profesional numerado (ej. `PRES-2026-001`).
   - Botón directo para compartir mediante la hoja nativa del móvil hacia WhatsApp.
6. **Histórico y estados:**
   - Listado filtrable por estado: `Borrador`, `Enviado`, `Aceptado`, `Rechazado`.
   - Opción de duplicar un presupuesto anterior para agilizar trabajos recurrentes.

---

## 2. Entidades y Modelo Relacional (PostgreSQL / Supabase)

El modelo se compone de **4 tablas principales**:

### `profiles` (El autónomo / empresa)
| Campo | Tipo | Descripción |
| :--- | :--- | :--- |
| `id` | `UUID` (PK) | Vinculado a `auth.users` |
| `business_name` | `TEXT` | Nombre comercial o del autónomo |
| `tax_id` | `TEXT` | NIF/CIF |
| `phone` | `TEXT` | Teléfono de contacto |
| `email` | `TEXT` | Correo electrónico |
| `address` | `TEXT` | Dirección fiscal |
| `logo_url` | `TEXT` | URL del logo en Supabase Storage |
| `default_hourly_rate` | `DECIMAL` | Tarifa horaria por defecto (ej. `45.00`) |
| `default_vat_rate` | `DECIMAL` | IVA por defecto (ej. `21.00`) |
| `quote_prefix` | `TEXT` | Prefijo de numeración (ej. `PRES-2026-`) |
| `next_quote_number` | `INT` | Contador correlativo para el siguiente documento |

### `clients` (Clientes del autónomo)
| Campo | Tipo | Descripción |
| :--- | :--- | :--- |
| `id` | `UUID` (PK) | Identificador único |
| `profile_id` | `UUID` (FK → `profiles.id`) | Autónomo propietario |
| `name` | `TEXT` | Nombre y apellidos o empresa |
| `phone` | `TEXT` | Teléfono (para enviar por WhatsApp) |
| `address` | `TEXT` | Dirección del trabajo |
| `tax_id` | `TEXT` (nullable) | NIF/CIF opcional |
| `created_at` | `TIMESTAMP` | Fecha de creación |

### `documents` (Presupuestos o partes de trabajo)
| Campo | Tipo | Descripción |
| :--- | :--- | :--- |
| `id` | `UUID` (PK) | Identificador único |
| `profile_id` | `UUID` (FK → `profiles.id`) | Autónomo propietario |
| `client_id` | `UUID` (FK → `clients.id`, nullable) | Cliente asociado |
| `type` | `ENUM` | `'presupuesto'` \| `'parte_trabajo'` |
| `doc_number` | `TEXT` | Número visible (ej. `PRES-2026-001`) |
| `status` | `ENUM` | `'borrador'` \| `'enviado'` \| `'aceptado'` \| `'rechazado'` |
| `raw_audio_transcript` | `TEXT` | Transcripción en bruto (útil para depurar errores de IA) |
| `notes` | `TEXT` | Observaciones, validez del presupuesto, garantía |
| `subtotal` | `DECIMAL` | Base imponible |
| `vat_rate` | `DECIMAL` | Porcentaje de IVA aplicado |
| `vat_amount` | `DECIMAL` | Cuota de IVA |
| `total` | `DECIMAL` | Importe total |
| `pdf_url` | `TEXT` (nullable) | URL del PDF generado en Storage |
| `created_at` | `TIMESTAMP` | Fecha de creación |

### `document_items` (Líneas del presupuesto)
| Campo | Tipo | Descripción |
| :--- | :--- | :--- |
| `id` | `UUID` (PK) | Identificador único |
| `document_id` | `UUID` (FK → `documents.id`, ON DELETE CASCADE) | Documento padre |
| `category` | `ENUM` | `'mano_obra'` \| `'material'` \| `'desplazamiento'` \| `'otros'` |
| `description` | `TEXT` | Concepto detallado |
| `quantity` | `DECIMAL` | Horas o unidades |
| `unit_price` | `DECIMAL` | Precio unitario |
| `line_total` | `DECIMAL` | Total de la línea (`quantity * unit_price`) |

---

## 3. Stack Tecnológico Recomendado

Enfocado en **bajo coste inicial, velocidad de desarrollo y cero fricción con tiendas de apps**:

* **Frontend:** **PWA (Progressive Web App)** con **Next.js / React + Tailwind CSS**. Se instala en el móvil del usuario desde el navegador, evita comisiones del 30% de Apple/Google y permite desplegar mejoras al instante.
* **Backend, Auth, DB y Storage:** **Supabase** (PostgreSQL + Autenticación + Storage para logos/PDFs + Edge Functions para proteger las claves de las APIs de IA).
* **Generación de PDF:** **`@react-pdf/renderer`** en el frontend (gratis, rápido y con control total del diseño).
* **Pasarela de pago (post-validación):** **Stripe Checkout** con suscripción mensual (`19 € - 29 €/mes`).

---

## 4. Pipeline y "Skills" de IA

No hace falta entrenar modelos propios; el núcleo se resuelve orquestando **dos llamadas en cadena**:

1. **Speech-to-Text (Audio → Texto):**
   - **Herramienta:** OpenAI Whisper (`whisper-1`) o **Groq Whisper** (muy rápido y económico).
   - **Ventaja:** Maneja bien ruido de obra/furgoneta, acentos locales y jerga de gremios (*"latiguillo"*, *"magnetotérmico"*, *"termo de 80 litros"*).
2. **Estructuración de Datos (Texto → JSON estricto):**
   - **Herramienta:** Un modelo rápido con soporte de *Structured Outputs* / JSON Schema (ej. `gpt-4o-mini` o `gemini-2.5-flash`).
   - **Reglas clave del System Prompt:**
     - Inyectar la `default_hourly_rate` del perfil del autónomo.
     - Si el audio indica *"3 horas de mano de obra"* sin especificar precio, usar `default_hourly_rate`.
     - Separar siempre los conceptos por categoría (`mano_obra`, `material`, `desplazamiento`, `otros`).
     - **Regla de oro:** Si no se menciona el precio de un material o servicio, devolver `unit_price: 0` y añadir una advertencia en `notes` para que el usuario lo complete manualmente en la pantalla de revisión (nunca inventar precios).

---

## 5. Checklist previo antes de programar

- [ ] **Definir el JSON Schema exacto:** Contrato estricto de datos entre la respuesta de la IA y el estado de la pantalla de edición.
- [ ] **Diseñar la plantilla del PDF:** En papel o Figma, priorizando una imagen limpia y profesional que supere a un Word o mensaje suelto de WhatsApp.
- [ ] **Recopilar 10 audios reales de prueba:** Grabar ejemplos con jerga, desorden y ruido de fondo para afinar el *prompt* antes de lanzar.
- [ ] **Respetar el alcance legal (Importante en España):** En el MVP generar únicamente **Presupuestos y Partes de Trabajo**, **no facturas legales**, para evitar los requisitos estrictos de facturación y normativa **VeriFactu / AEAT** en la fase inicial.