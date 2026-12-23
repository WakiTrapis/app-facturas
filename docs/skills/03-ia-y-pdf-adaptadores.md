# Skill: Adaptadores Desacoplados (IA y PDF)

## Regla de Oro: Pattern Adapter
Ninguna pantalla ni Server Action puede importar directamente el SDK de OpenAI, Groq o `@react-pdf/renderer`. Todo pasa por una interfaz limpia en `src/lib/`.

## 1. Speech-to-Text (`src/lib/ai/stt.adapter.ts`)
- Exporta una única función con contrato fijo:
  `transcribeAudio(input: { file: Blob; mimeType: string; language?: 'es' }): Promise<string>`
- Si mañana se cambia de Groq Whisper a OpenAI o Deepgram, solo se modifica la implementación interna de este archivo.

## 2. Extractor Estructurado (`src/lib/ai/extractor.adapter.ts`)
- Exporta una única función con contrato fijo:
  `extractQuoteFromTranscript(input: { transcript: string; defaultHourlyRate: number; defaultVatRate: number }): Promise<ExtractedQuoteDTO>`
- La respuesta cruda del LLM se valida SIEMPRE con `ExtractedQuoteSchema.safeParse()`.
- **Regla anti-alucinación:** Si un concepto no tiene precio explícito en el audio, devolver `unit_price: 0` y añadir el aviso correspondiente en `warnings: string[]`. Nunca inventar precios.
- El *System Prompt* vive en un archivo dedicado (`src/lib/ai/prompts/quote-extraction.prompt.ts`) para poder iterarlo y mejorarlo sin tocar lógica de código.

## 3. Generador de PDF (`src/lib/pdf/quote-pdf.service.ts`)
- Recibe únicamente un `DocumentDetailDTO` ya calculado y validado (nunca hace queries a base de datos).
- Separa el **diseño visual** (`quote-template.tsx`) de la **exportación/compartición** (`share-pdf.ts`).
- Implementa la **Web Share API** (`navigator.share({ files: [pdfFile] })`) con fallback automático a descarga directa si el navegador no soporta compartir archivos.

## Proveedor de IA (MVP a coste 0 €)
- Proveedor principal: **Groq** (`GROQ_API_KEY`) mediante su API compatible con OpenAI (`https://api.groq.com/openai/v1`).
- **Transcripción (Voz → Texto):** `whisper-large-v3-turbo` (o `whisper-large-v3`).
- **Extracción estructurada (Texto → JSON):** modelo Llama en Groq con salida JSON validada estrictamente con **Zod**.
- **Adaptador Mock:** mantener un `mock-ai.adapter.ts` seleccionable por variable de entorno (`AI_PROVIDER=mock|groq`) para pruebas locales sin gastar cuota.
- **Patrón Adaptador obligatorio:** el resto de la app nunca importa el SDK ni la URL de Groq directamente; solo consume la interfaz interna en `src/lib/ai/`.