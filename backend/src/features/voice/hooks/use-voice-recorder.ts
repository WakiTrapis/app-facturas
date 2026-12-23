"use client";

import { useEffect, useRef, useState } from "react";
import { validateAudio, type ReadyAudio } from "../services/audio-validation";

type Status = "idle" | "requesting" | "recording" | "cancelled" | "processing" | "ready" | "error";
type Session = {
  stream?: MediaStream;
  recorder?: MediaRecorder;
  started?: number;
  durationMs?: number;
  cancelled: boolean;
};

const formats = ["audio/webm;codecs=opus", "audio/mp4", "audio/webm", "audio/ogg;codecs=opus"];

function microphoneError(error: unknown): string {
  if (error instanceof DOMException) {
    if (error.name === "NotAllowedError" || error.name === "SecurityError") {
      return "Permite el acceso al micrófono en los ajustes del navegador.";
    }
    if (error.name === "NotFoundError" || error.name === "DevicesNotFoundError") {
      return "No se ha encontrado ningún micrófono.";
    }
    if (error.name === "NotReadableError") return "El micrófono está ocupado o no está disponible.";
  }
  return "No se pudo iniciar el micrófono. Comprueba que esté disponible.";
}

function release(session: Session) {
  session.stream?.getTracks().forEach(track => track.stop());
}

export function useVoiceRecorder(onAudioReady: (audio: ReadyAudio) => void) {
  const sessionRef = useRef<Session | null>(null);
  const callbackRef = useRef(onAudioReady);
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => { callbackRef.current = onAudioReady; }, [onAudioReady]);

  useEffect(() => {
    return () => {
      const session = sessionRef.current;
      sessionRef.current = null;
      if (!session) return;
      session.cancelled = true;
      if (session.recorder && session.recorder.state !== "inactive") session.recorder.stop();
      release(session);
    };
  }, []);

  useEffect(() => {
    if (status !== "recording") return;
    const timer = window.setInterval(() => {
      const start = sessionRef.current?.started;
      if (start !== undefined) setElapsed(performance.now() - start);
    }, 100);
    return () => window.clearInterval(timer);
  }, [status]);

  async function start() {
    if (sessionRef.current) return;
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setStatus("error");
      setMessage("Este navegador no permite grabar audio. Usa HTTPS o localhost y un navegador compatible.");
      return;
    }
    const session: Session = { cancelled: false };
    sessionRef.current = session;
    setElapsed(0);
    setMessage("");
    setStatus("requesting");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      session.stream = stream;
      if (session.cancelled || sessionRef.current !== session) {
        release(session);
        return;
      }
      const mimeType = formats.find(type => MediaRecorder.isTypeSupported(type));
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      session.recorder = recorder;
      const chunks: Blob[] = [];
      recorder.ondataavailable = event => { if (event.data.size) chunks.push(event.data); };
      recorder.onerror = () => {
        session.cancelled = true;
        release(session);
        if (sessionRef.current === session) {
          sessionRef.current = null;
          setStatus("error");
          setMessage("Se interrumpió la grabación. Inténtalo de nuevo.");
        }
      };
      recorder.onstop = () => {
        release(session);
        if (sessionRef.current !== session) return;
        sessionRef.current = null;
        if (session.cancelled) return;
        const actualType = recorder.mimeType || chunks[0]?.type || "";
        const durationMs = session.durationMs ?? (session.started === undefined ? 0 : performance.now() - session.started);
        const blob = new Blob(chunks, { type: actualType });
        const result = validateAudio({ blob, mimeType: actualType, durationMs });
        if (!result.ok) {
          setStatus("error");
          setMessage(result.message);
          return;
        }
        setStatus("ready");
        setMessage("Audio validado y listo.");
        callbackRef.current(result.data);
      };
      recorder.start();
      session.started = performance.now();
      setStatus("recording");
    } catch (error) {
      release(session);
      if (sessionRef.current !== session) return;
      sessionRef.current = null;
      setStatus("error");
      setMessage(microphoneError(error));
    }
  }

  function finish(cancel = false) {
    const session = sessionRef.current;
    if (!session) return;
    session.cancelled = cancel;
    if (cancel || !session.recorder) {
      sessionRef.current = null;
      if (session.recorder && session.recorder.state !== "inactive") session.recorder.stop();
      release(session);
      setStatus("cancelled");
      setMessage("Grabación cancelada.");
      return;
    }
    if (session.recorder.state !== "inactive") {
      session.durationMs = session.started === undefined ? 0 : performance.now() - session.started;
      setStatus("processing");
      session.recorder.stop();
      release(session);
    }
  }

  return { status, message, elapsed, start, finish };
}
