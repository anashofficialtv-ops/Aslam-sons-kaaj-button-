// Free browser-native Hindi Voice Guide using Web Speech API (no paid API required)

import { useEffect, useState } from 'react';

type Listener = (speakingId: string | null) => void;

let currentSpeakingId: string | null = null;
const listeners = new Set<Listener>();
let cachedVoices: SpeechSynthesisVoice[] = [];

function notifyListeners() {
  for (const fn of listeners) {
    fn(currentSpeakingId);
  }
}

function loadVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  const voices = window.speechSynthesis.getVoices();
  if (voices.length > 0) {
    cachedVoices = voices;
  }
  return cachedVoices;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  loadVoices();
  window.speechSynthesis.onvoiceschanged = () => {
    loadVoices();
  };
}

function pickBestHindiVoice(): SpeechSynthesisVoice | null {
  const voices = loadVoices();
  if (voices.length === 0) return null;

  // Prefer explicit hi-IN voice, especially Google / natural Hindi voices
  const hiInVoices = voices.filter((v) => v.lang.toLowerCase().replace('_', '-') === 'hi-in');
  if (hiInVoices.length > 0) {
    const preferred =
      hiInVoices.find((v) => /google|natural|lekha|heera|kalpana/i.test(v.name)) || hiInVoices[0];
    return preferred;
  }

  // Fallback to any Hindi voice
  const anyHi = voices.find((v) => v.lang.toLowerCase().startsWith('hi'));
  if (anyHi) return anyHi;

  // Fallback to Indian English voice so pronunciation of Hindi words is still understandable
  const enIn = voices.find((v) => v.lang.toLowerCase().replace('_', '-') === 'en-in');
  return enIn || null;
}

export function stopSpeaking(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore synthesis cancel errors on restricted WebViews
    }
  }
  if (currentSpeakingId !== null) {
    currentSpeakingId = null;
    notifyListeners();
  }
}

export function speakHindi(text: string, id: string): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return false;
  }

  // Tapping the same active speaker toggles stop
  if (currentSpeakingId === id && window.speechSynthesis.speaking) {
    stopSpeaking();
    return false;
  }

  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore
  }

  const cleanText = text.trim();
  if (!cleanText) {
    currentSpeakingId = null;
    notifyListeners();
    return false;
  }

  const utterance = new SpeechSynthesisUtterance(cleanText);
  utterance.lang = 'hi-IN';
  utterance.rate = 0.94;
  utterance.pitch = 1.0;

  const voice = pickBestHindiVoice();
  if (voice) {
    utterance.voice = voice;
    utterance.lang = voice.lang || 'hi-IN';
  }

  currentSpeakingId = id;
  notifyListeners();

  utterance.onend = () => {
    if (currentSpeakingId === id) {
      currentSpeakingId = null;
      notifyListeners();
    }
  };

  utterance.onerror = () => {
    if (currentSpeakingId === id) {
      currentSpeakingId = null;
      notifyListeners();
    }
  };

  try {
    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    currentSpeakingId = null;
    notifyListeners();
    return false;
  }
}

export function useVoiceGuide() {
  const [speakingId, setSpeakingId] = useState<string | null>(currentSpeakingId);

  useEffect(() => {
    const handler: Listener = (nextId) => setSpeakingId(nextId);
    listeners.add(handler);
    return () => {
      listeners.delete(handler);
    };
  }, []);

  return {
    speakingId,
    isSpeakingAny: speakingId !== null,
    speak: speakHindi,
    stop: stopSpeaking,
  };
}
