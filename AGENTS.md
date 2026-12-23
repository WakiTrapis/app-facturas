# Instrucciones del Proyecto (Codex)

Antes de planificar, crear issues o escribir código en este repositorio:
1. Lee `plan_mvp_presupuestos_voz.md` para respetar el alcance del MVP (solo presupuestos y partes, sin facturación legal VeriFactu).
2. Aplica SIEMPRE `docs/skills/00-arquitectura-modular.md` y `docs/skills/06-calidad-y-errores.md` en cualquier tarea de código.
3. Si la tarea toca una capa específica, lee también su skill correspondiente en `docs/skills/`:
   - UI / Mobile-first / PWA -> `01-frontend-pwa.md`
   - Base de datos / SQL / RLS -> `02-backend-supabase.md`
   - IA (Whisper/LLM) y PDF -> `03-ia-y-pdf-adaptadores.md`
   - Issues en GitHub -> `05-github-issues.md`

## Checklist obligatorio antes de dar una tarea por terminada
- [ ] ¿Ningún componente supera las 180 líneas ni hace llamadas directas a Supabase/IA?
- [ ] ¿Toda entrada y salida de IA está validada con Zod?
- [ ] ¿Se usa `ActionResult<T>` y errores amigables en español?
- [ ] ¿Hay TypeScript estricto sin `any`?
- [ ] ¿Si se modificó BD, existe política RLS explícita?