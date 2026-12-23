# Skill: Diseñador de PDF Comercial (`@react-pdf/renderer`)

## Objetivo
Generar un PDF A4 limpio, moderno y de aspecto profesional que dé confianza al cliente final del autónomo.

## Estructura Obligatoria del PDF
- **Cabecera:** Logo del autónomo (si existe), nombre comercial, NIF, teléfono, dirección + número de documento (`PRES-2026-001`) y fecha.
- **Bloque cliente:** Nombre, dirección y teléfono (si se han capturado).
- **Tabla de conceptos:** Agrupados o etiquetados por tipo (Mano de obra / Material / Desplazamiento) con Descripción, Cantidad, Precio Unitario e Importe.
- **Totales claros:** Base imponible (Subtotal), IVA (% e importe) y **TOTAL** destacado.
- **Pie legal básico:** Validez del presupuesto (ej. "Válido durante 15 días") y observaciones.

## Compartir
- Implementa la **Web Share API** (`navigator.share({ files: [pdfFile] })`) para abrir directamente el menú nativo de compartir en móvil (WhatsApp, email) con un fallback automático a descarga directa si el navegador no soporta compartir archivos.