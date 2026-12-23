# Skill: Contratos, Manejo de Errores y Verificación

## Patrón Result (Sin excepciones sin controlar hacia la UI)
Toda Server Action o llamada a servicio debe devolver un tipo discriminado predecible:
```ts
export type ActionResult<T> =
  | { ok: true; data: T }
  | {
      ok: false;
      error: {
        code: ErrorCode;
        message: string;
        fieldErrors?: Record<string, string[]>;
      };
    };
```

## Diccionario de Errores Tipados (`src/lib/errors/`)
- Define códigos explícitos: `UNAUTHORIZED`, `VALIDATION_ERROR`, `AUDIO_TOO_LARGE`, `AUDIO_EMPTY`, `STT_FAILED`, `AI_EXTRACTION_FAILED`, `DB_ERROR`, `NOT_FOUND`.
- El `message` que llega al cliente SIEMPRE es legible en español de España (ej. *"El audio está vacío o no se ha escuchado bien. Prueba a grabar más cerca del micro"*).
- El error técnico real (stack trace, código de Postgres/OpenAI) se registra únicamente en servidor (`console.error` estructurado), nunca se expone al usuario.

## Validación en Frontera
- Toda entrada externa (formulario, audio, respuesta JSON de la IA, query params) se valida con **Zod** usando `.safeParse()` antes de entrar en la lógica de negocio.
- Si una regla de negocio falla (ej. `unit_price < 0`), el error se captura en el schema o en el Service.

## Estrategia de Refactorización Segura
- Antes de modificar un archivo existente, verifica sus dependencias y reutiliza helpers ya creados en `shared/` o `features/*/services/`.
- Si una función de cálculo de negocio (ej. `calculateDocumentTotals`) cambia o se crea, genera un test unitario mínimo para ella.