"use client";

import { useRef, type PointerEvent, type KeyboardEvent } from "react";
import { useVoiceRecorder } from "../hooks/use-voice-recorder";
import type { ReadyAudio } from "../services/audio-validation";

export function VoiceRecorderButton({ onAudioReady }: {
  onAudioReady: (audio: ReadyAudio) => void;
}) {
  const recorder = useVoiceRecorder(onAudioReady);
  const pointer = useRef<{ id: number; y: number; x: number } | null>(null);
  const keyboardHeld = useRef(false);

  function down(event: PointerEvent<HTMLButtonElement>) {
    if (pointer.current || keyboardHeld.current || event.button !== 0) return;
    pointer.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
    void recorder.start();
  }

  function up(event: PointerEvent<HTMLButtonElement>, cancel: boolean) {
    if (pointer.current?.id !== event.pointerId) return;
    pointer.current = null;
    recorder.finish(cancel);
  }

  function move(event: PointerEvent<HTMLButtonElement>) {
    const origin = pointer.current;
    if (!origin || origin.id !== event.pointerId) return;
    if (Math.hypot(event.clientX - origin.x, event.clientY - origin.y) > 90) {
      pointer.current = null;
      recorder.finish(true);
    }
  }

  function keyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (![" ", "Enter"].includes(event.key)) return;
    event.preventDefault();
    if (event.repeat || pointer.current || keyboardHeld.current) return;
    keyboardHeld.current = true;
    void recorder.start();
  }

  function keyUp(event: KeyboardEvent<HTMLButtonElement>) {
    if (![" ", "Enter"].includes(event.key)) return;
    event.preventDefault();
    if (!keyboardHeld.current) return;
    keyboardHeld.current = false;
    recorder.finish();
  }

  const seconds = Math.floor(recorder.elapsed / 1000);
  const timer = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
  return (
    <section className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4">
      <h2 className="text-lg font-bold">Nota de voz</h2>
      <p className="text-sm text-slate-600">
        Mantén pulsado para hablar y suelta para terminar. Desliza para cancelar.
        La primera vez, permite el micrófono y vuelve a pulsar si hace falta.
      </p>
      <button type="button" className={`min-h-14 touch-none select-none rounded-xl px-5 font-semibold text-white ${recorder.status === "recording" ? "bg-red-600" : "bg-blue-600"}`}
        onPointerDown={down} onPointerUp={event => up(event, false)}
        onPointerCancel={event => up(event, true)}
        onLostPointerCapture={event => up(event, true)} onPointerMove={move}
        onContextMenu={event => event.preventDefault()}
        onKeyDown={keyDown} onKeyUp={keyUp}
        onBlur={() => {
          if (keyboardHeld.current) {
            keyboardHeld.current = false;
            recorder.finish(true);
          }
        }}>
        {recorder.status === "recording" ? `● Grabando ${timer}` : "Hablar"}
      </button>
      {recorder.status === "recording" && (
        <button type="button" className="min-h-12 rounded-lg border text-red-700"
          onClick={() => {
            pointer.current = null;
            keyboardHeld.current = false;
            recorder.finish(true);
          }}>Cancelar grabación</button>
      )}
      <p role="status" className="text-sm text-slate-700">
        {recorder.status === "requesting" ? "Solicitando acceso al micrófono…" :
          recorder.status === "recording" ? "Grabación en curso." :
          recorder.status === "processing" ? "Validando audio…" :
          recorder.message || "En reposo."}
      </p>
    </section>
  );
}
