# Skill: Arquitectura Modular y Código Mantenible

## Principio Rector
Separación estricta de responsabilidades (**Feature-Based + Capas Limpias**). Todo cambio futuro (cambiar proveedor de IA, rediseñar el PDF, cambiar una regla de IVA) debe afectar únicamente a 1 archivo o módulo aislado.

## Estructura de Carpetas Obligatoria
```text
src/
├── app/                     # Solo rutas, layouts y montaje de páginas (cero lógica de negocio)
├── features/
│   └── quotes/              # Módulo autónomo de Presupuestos/Partes
│       ├── components/      # UI pura (sin llamadas a Supabase ni fetch directos)
│       ├── hooks/           # Estado de UI y orquestación en cliente
│       ├── actions/         # Server Actions / Controladores (validan input y llaman al service)
│       ├── services/        # Lógica de negocio pura (cálculos, reglas de dominio)
│       ├── repositories/    # Acceso a datos (Supabase). Única capa que conoce SQL/tablas
│       ├── schemas/         # Contratos Zod y DTOs de entrada/salida
│       └── types/           # Tipos TypeScript del dominio
├── lib/
│   ├── ai/                  # Adaptadores desacoplados (stt.adapter.ts, extractor.adapter.ts)
│   ├── pdf/                 # Plantilla y motor PDF aislado
│   ├── supabase/            # Clientes server/client configurados
│   └── errors/              # Clase AppError y diccionario de errores amigables
└── shared/                  # Componentes UI genéricos y utilidades reutilizables (moneda, fechas)