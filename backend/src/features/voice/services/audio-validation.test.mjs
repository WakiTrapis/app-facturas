import test from "node:test";
import assert from "node:assert/strict";
import { validateAudio } from "./audio-validation.ts";

const audio = { blob: new Blob(["audio"]), mimeType: "audio/webm;codecs=opus", durationMs: 500 };

test("acepta audio válido con parámetros MIME", () => {
  assert.equal(validateAudio(audio).ok, true);
});

test("rechaza audio vacío, corto o formato desconocido", () => {
  assert.equal(validateAudio({ ...audio, blob: new Blob() }).ok, false);
  assert.equal(validateAudio({ ...audio, durationMs: 299 }).ok, false);
  assert.equal(validateAudio({ ...audio, durationMs: NaN }).ok, false);
  assert.equal(validateAudio({ ...audio, mimeType: "text/plain" }).ok, false);
});
