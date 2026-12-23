# Skill 5: Gestor de Backlog y Creación de Issues en GitHub (Codex + Linearidad Vertical)

## Objetivo
Utilizar la integración nativa de GitHub en Codex para analizar el repositorio y desglosar el proyecto o una épica en **issues accionables, atómicos y lineales**. Cada issue debe representar una funcionalidad completa de extremo a extremo (*vertical slice*), nunca capas aisladas (prohibido crear un issue solo para "tablas SQL" y otro solo para "botones").

## Proceso Obligatorio
1. **Inspección previa:** Lee el plan del proyecto (`plan_mvp_presupuestos_voz.md` o la documentación del repo) y revisa los issues ya existentes en GitHub mediante la integración para evitar duplicados y respetar las etiquetas y numeración actuales.
2. **Propuesta y confirmación:** Antes de crear issues en masa, muestra el árbol resumido (Título + Orden de ejecución + Dependencias). Espera confirmación, salvo que el usuario haya pedido crearlos directamente.
3. **Creación mediante la integración:** Crea cada issue directamente en el repositorio conectado de GitHub usando la integración disponible en Codex, respetando el orden de dependencias (bloqueantes primero). Si en una sesión concreta no hay permisos de escritura para abrir issues, genera los bloques Markdown listos para pegar sin inventar que se crearon.

## Regla de Linearidad Vertical (Checklist Obligatoria por Issue)
Todo issue de funcionalidad DEBE detallar, en orden lineal y como checkboxes (`- [ ]`), las capas que le apliquen:

1. **UI / Punto de entrada:** Botón, pantalla, modal o disparador visible (mobile-first).
2. **Estado y Procesos de cliente:** Flujo de interacción, estados de carga, feedback visual y errores amigables.
3. **DTOs y Contratos de datos:** Interfaces TypeScript, esquemas `Zod` de entrada/salida y contrato JSON (si interviene IA).
4. **Validaciones y Excepciones:** Reglas de negocio (ej. precios >= 0, audio no vacío) y errores tipados con códigos claros.
5. **Base de datos y Persistencia:** Migración SQL, tablas/columnas afectadas, índices y relaciones (FK).
6. **Controladores / API / Edge Functions:** Endpoint, Server Action o función serverless que orquesta la petición.
7. **Servicios y Lógica de negocio:** Métodos puros, cálculos (totales, IVA), llamadas a IA (Whisper/LLM) o generación de PDF.
8. **Seguridad y Permisos:** Políticas RLS (`auth.uid() = profile_id`), validación de sesión, sanitización de inputs y cero claves privadas en cliente.
9. **Criterios de aceptación (DoD):** Cómo comprobar manualmente en 30 segundos que el flujo completo funciona.

## Plantilla de Cuerpo de Issue
```markdown
## Objetivo
[1-2 frases explicando qué valor entrega esta funcionalidad]

## Dependencias
- Bloqueado por: #[número] (o "Ninguna")

## Desglose Lineal
### 1. Frontend / UI
- [ ] ...
### 2. Contratos, Validaciones y Excepciones
- [ ] DTOs y esquemas Zod
- [ ] Validaciones de negocio y manejo de excepciones
### 3. Base de datos y Seguridad
- [ ] Migración SQL / Tablas / Relaciones
- [ ] Políticas RLS y validación de permisos
### 4. Backend (Controladores y Servicios)
- [ ] Endpoint / Server Action / Edge Function
- [ ] Servicios, métodos de negocio e integraciones (IA / PDF)

## Criterios de Aceptación
- [ ] [Condición verificable 1]
- [ ] [Condición verificable 2]