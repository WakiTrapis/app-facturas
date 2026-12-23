"use client";

import { useEffect, useRef, useState } from "react";
import { VoiceRecorderButton } from "./voice-recorder-button";
import type { ReadyAudio } from "../services/audio-validation";

export function VoiceCapture() {
  const [recording, setRecording] = useState<{ audio: ReadyAudio; url: string } | null>(null);
  const urlRef = useRef<string | null>(null);

  function discard() {
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = null;
    setRecording(null);
  }

  function receive(audio: ReadyAudio) {
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    const url = URL.createObjectURL(audio.blob);
    urlRef.current = url;
    setRecording({ audio, url });
  }

  useEffect(() => () => {
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
  }, []);

  return (
    <div className="grid gap-3">
      <VoiceRecorderButton onAudioReady={receive} />
      {recording && (
        <section className="grid gap-2 rounded-xl bg-white p-4">
          <p role="status" className="font-semibold text-green-700">Audio recibido y validado</p>
          <p>{(recording.audio.durationMs / 1000).toFixed(1)} s · {(recording.audio.blob.size / 1024).toFixed(1)} KB</p>
          <audio controls src={recording.url} className="w-full" />
          <button type="button" onClick={discard} className="min-h-12 rounded-lg border">Descartar audio</button>
        </section>
      )}
    </div>
  );
}
