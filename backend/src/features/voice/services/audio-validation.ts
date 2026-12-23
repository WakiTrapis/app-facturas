export type ReadyAudio = { blob: Blob; mimeType: string; durationMs: number };

const supportedTypes = new Set([
  "audio/webm", "audio/mp4", "audio/ogg", "audio/wav", "audio/x-wav", "audio/mpeg",
]);

export function validateAudio(audio: ReadyAudio):
  { ok: true; data: ReadyAudio } | { ok: false; message: string } {
  if (audio.blob.size === 0) {
    return { ok: false, message: "La grabación está vacía. Prueba de nuevo." };
  }
  if (!Number.isFinite(audio.durationMs) || audio.durationMs < 300) {
    return { ok: false, message: "La grabación es demasiado corta. Mantén pulsado un poco más." };
  }
  const baseType = audio.mimeType.split(";")[0].trim().toLowerCase();
  if (!supportedTypes.has(baseType)) {
    return { ok: false, message: "El formato de audio no es compatible con este navegador." };
  }
  return { ok: true, data: audio };
}
