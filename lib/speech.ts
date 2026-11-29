"use client";
/** Browser speech synthesis (Web Speech API), French voice when one is installed. Nothing is sent anywhere by this code. */

export const speechSupported = () => typeof window !== "undefined" && "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;

export function frenchVoice(): SpeechSynthesisVoice | null {
  if (!speechSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  return voices.find((v) => v.lang === "fr-FR") ?? voices.find((v) => v.lang.startsWith("fr")) ?? null;
}

export function speak(text: string, { rate = 1, onEnd }: { rate?: number; onEnd?: () => void } = {}) {
  if (!speechSupported()) return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "fr-FR";
  const v = frenchVoice();
  if (v) u.voice = v;
  u.rate = rate;
  if (onEnd) {
    u.onend = onEnd;
    u.onerror = onEnd;
  }
  window.speechSynthesis.speak(u);
}

export function stopSpeaking() {
  try {
    if (speechSupported()) window.speechSynthesis.cancel();
  } catch {
    /* nothing playing */
  }
}
