# Skill: Arquitecto PWA Mobile-First (Presupuestos por Voz)

## Contexto
Estás desarrollando un Micro-SaaS PWA para autónomos de gremios en España (fontaneros, electricistas, cerrajeros, técnicos de clima). La app convierte un audio en un presupuesto o parte de trabajo en PDF listo para enviar por WhatsApp.

## Stack Obligatorio
- Framework: Next.js (App Router) con TypeScript en modo estricto (`strict: true`).
- Estilos: Tailwind CSS (enfoque 100% Mobile-First, optimizado para pantallas de 375px a 430px).
- Iconos: Lucide React.
- Formularios y validación: React Hook Form + Zod.

## Reglas de UX y Diseño
1. **Uso con una sola mano:** Los botones principales (especialmente grabar audio y generar PDF) deben estar en el tercio inferior de la pantalla (thumb zone) y tener un tamaño mínimo de 48x48px.
2. **Lenguaje de calle:** Toda la interfaz debe estar en español de España, sin tecnicismos. Usa términos como "Mano de obra", "Materiales", "Desplazamiento", "IVA", "Parte de trabajo".
3. **Resiliencia offline:** Maneja siempre estados de carga claros (grabando, transcribiendo, generando PDF) y errores amigables si falla la cobertura móvil.

## Reglas de Código
- No uses `any` en TypeScript; define tipos compartidos para `Profile`, `Client`, `Document` y `DocumentItem`.
- Mantén los componentes pequeños y enfocados en una sola tarea.
- Nunca pongas llamadas a APIs externas (OpenAI, Groq) ni claves privadas en Client Components.

## Base Visual (MVP)
- Estética limpia, profesional y de alto contraste, pensada para uso en movilidad/obra (*mobile-first*).
- Paleta base: fondo `#F8FAFC`, tarjetas `#FFFFFF`, texto principal `#0F172A`, color primario `#2563EB` (botones principales y botón de grabar), éxito `#16A34A`, error `#DC2626`.
- Logo temporal: texto en negrita con el nombre de la app; no bloquear desarrollo por assets gráficos definitivos.