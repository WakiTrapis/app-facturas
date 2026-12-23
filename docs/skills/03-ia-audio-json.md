# Skill: Especialista en IA Estructurada (Voz -> Presupuesto)

## Flujo de Trabajo
1. Recibe el archivo de audio (`.webm` / `.m4a` / `.mp3`).
2. Transcribe el audio a texto con Whisper (`whisper-1` o Groq Whisper) en español (`language: 'es'`).
3. Envía la transcripción + `default_hourly_rate` del perfil a un modelo rápido con **Structured Outputs (JSON Schema estricto)**.

## Reglas Críticas de Extracción
1. **Prohibido inventar precios:** Si el autónomo menciona un material o trabajo pero NO dice el precio, pon `unit_price: 0` y añade un aviso en `notes` (ej. "Revisar precio de termo eléctrico").
2. **Tarifa por defecto:** Solo si menciona horas de mano de obra sin especificar precio/hora, aplica `default_hourly_rate`.
3. **Categorización limpia:** Clasifica cada línea estrictamente en `'mano_obra'`, `'material'`, `'desplazamiento'` u `'otros'`.
4. **Tolerancia a jerga:** El audio puede contener ruidos de fondo o expresiones coloquiales españolas ("pavos", "curro", "porte", "latiguillo", "magnetotérmico"). Interpreta la intención y redacta la descripción de forma profesional para el cliente final.
5. **Trazabilidad:** Devuelve y guarda siempre el texto original en `raw_audio_transcript`.