// Free browser-native Multi-Character Hindi Voice Assistant using Web Speech API (no paid API)

import { useEffect, useState } from 'react';

export type VoiceCharacterId =
  | 'female'
  | 'male'
  | 'anime_girl'
  | 'asta'
  | 'luffy'
  | 'zoro'
  | 'light'
  | 'eren'
  | 'doraemon';

export interface VoiceCharacterPreset {
  id: VoiceCharacterId;
  name: string;
  desc: string;
  pitch: number;
  rate: number;
  genderHint?: 'female' | 'male';
  sampleLine: string;
}

export const VOICE_CHARACTERS: VoiceCharacterPreset[] = [
  {
    id: 'female',
    name: 'फीमेल (20-25 साल)',
    desc: 'मधुर आवाज',
    pitch: 1.2,
    rate: 1.0,
    genderHint: 'female',
    sampleLine: 'नमस्ते! असलम सन्स काज बटन शॉप, हारून मार्केट मलाई में आपका स्वागत है।',
  },
  {
    id: 'male',
    name: 'मेल (~30 साल)',
    desc: 'स्पष्ट पुरुष आवाज',
    pitch: 0.95,
    rate: 1.0,
    genderHint: 'male',
    sampleLine: 'नमस्ते भाई! यहाँ सिलाई का सारा सामान और काज बटन की बुकिंग आसानी से होती है।',
  },
  {
    id: 'anime_girl',
    name: 'जापानी एनिमे गर्ल (15-20 साल)',
    desc: 'प्यारी, पतली एनिमे शैली',
    pitch: 1.55,
    rate: 1.15,
    genderHint: 'female',
    sampleLine: 'हाय! असलम सन्स काज बटन शॉप में आपका स्वागत है! चलिए जल्दी से सामान चुनते हैं!',
  },
  {
    id: 'asta',
    name: 'आस्ता (Black Clover)',
    desc: 'जोश भरी ऊंची आवाज',
    pitch: 1.3,
    rate: 1.22,
    genderHint: 'male',
    sampleLine: 'हार नहीं मानना है! सबसे तेज़ काज बटन और सिलाई का बढ़िया सामान यहीं मिलेगा!',
  },
  {
    id: 'luffy',
    name: 'लफी (One Piece)',
    desc: 'मस्तमौला उत्साही आवाज',
    pitch: 1.25,
    rate: 1.15,
    genderHint: 'male',
    sampleLine: 'योहो! चलो बढ़िया धागा, बटन और काज की बुकिंग अभी पक्की करते हैं, मज़ा आ जाएगा!',
  },
  {
    id: 'zoro',
    name: 'ज़ोरो (One Piece)',
    desc: 'भारी, गंभीर आवाज',
    pitch: 0.65,
    rate: 0.88,
    genderHint: 'male',
    sampleLine: 'असलम सन्स काज बटन शॉप। पक्का काम, सटीक समय और भरोसेमंद रेट।',
  },
  {
    id: 'light',
    name: 'लाइट यागामी (Death Note)',
    desc: 'शांत, चतुर गंभीर आवाज',
    pitch: 0.85,
    rate: 0.95,
    genderHint: 'male',
    sampleLine: 'सब कुछ बिल्कुल तय समय पर होगा। अपना स्लॉट चुनें और निश्चिंत हो जाएँ।',
  },
  {
    id: 'eren',
    name: 'एरेन येगर (Attack on Titan)',
    desc: 'गहरी, जोशीली आवाज',
    pitch: 0.75,
    rate: 1.05,
    genderHint: 'male',
    sampleLine: 'आगे बढ़ो! समय बचाओ, अभी काज बटन बुक करो और अपना काम सबसे पहले करवाओ!',
  },
  {
    id: 'doraemon',
    name: 'डोरेमोन (Doraemon)',
    desc: 'मजेदार कार्टून जैसी ऊंची आवाज',
    pitch: 1.75,
    rate: 1.1,
    genderHint: 'female',
    sampleLine: 'हेलो दोस्तों! मैं हूँ डोरेमोन! असलम सन्स की दुकान पर सिलाई का हर सामान मिलेगा!',
  },
];

const VOICE_STORAGE_KEY = 'aslamsons_voice_preset_v1';

type SpeakingListener = (speakingId: string | null) => void;
type PresetListener = (presetId: VoiceCharacterId) => void;

let currentSpeakingId: string | null = null;
let currentPresetId: VoiceCharacterId = loadStoredPreset();
const speakingListeners = new Set<SpeakingListener>();
const presetListeners = new Set<PresetListener>();
let cachedVoices: SpeechSynthesisVoice[] = [];

function loadStoredPreset(): VoiceCharacterId {
  try {
    const raw = localStorage.getItem(VOICE_STORAGE_KEY);
    if (raw && VOICE_CHARACTERS.some((v) => v.id === raw)) {
      return raw as VoiceCharacterId;
    }
  } catch {
    // Ignore storage errors
  }
  return 'female';
}

function notifySpeakingListeners() {
  for (const fn of speakingListeners) {
    fn(currentSpeakingId);
  }
}

function notifyPresetListeners() {
  for (const fn of presetListeners) {
    fn(currentPresetId);
  }
}

export function getVoicePresetById(id: VoiceCharacterId): VoiceCharacterPreset {
  return VOICE_CHARACTERS.find((v) => v.id === id) || VOICE_CHARACTERS[0];
}

export function getSelectedVoicePreset(): VoiceCharacterPreset {
  return getVoicePresetById(currentPresetId);
}

export function setSelectedVoicePreset(id: VoiceCharacterId): void {
  if (!VOICE_CHARACTERS.some((v) => v.id === id)) return;
  currentPresetId = id;
  try {
    localStorage.setItem(VOICE_STORAGE_KEY, id);
  } catch {
    // Ignore storage errors
  }
  notifyPresetListeners();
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

function pickBestHindiVoice(genderHint?: 'female' | 'male'): SpeechSynthesisVoice | null {
  const voices = loadVoices();
  if (voices.length === 0) return null;

  const hiVoices = voices.filter((v) => {
    const lang = v.lang.toLowerCase().replace('_', '-');
    return lang === 'hi-in' || lang.startsWith('hi');
  });

  if (hiVoices.length > 0) {
    if (genderHint === 'male') {
      const maleVoice = hiVoices.find((v) => /male|hemant|madhur|prabhat|rishi/i.test(v.name));
      if (maleVoice) return maleVoice;
    } else if (genderHint === 'female') {
      const femaleVoice = hiVoices.find((v) =>
        /female|swara|kalpana|lekha|heera|google हिन्दी/i.test(v.name)
      );
      if (femaleVoice) return femaleVoice;
    }
    const preferred =
      hiVoices.find((v) => /google|natural|swara|lekha|heera|kalpana/i.test(v.name)) ||
      hiVoices[0];
    return preferred;
  }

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
    notifySpeakingListeners();
  }
}

export function speakHindi(
  text: string,
  id: string,
  overridePresetId?: VoiceCharacterId
): boolean {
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
    notifySpeakingListeners();
    return false;
  }

  const preset = getVoicePresetById(overridePresetId || currentPresetId);
  const utterance = new SpeechSynthesisUtterance(cleanText);
  utterance.lang = 'hi-IN';
  utterance.pitch = preset.pitch;
  utterance.rate = preset.rate;

  const voice = pickBestHindiVoice(preset.genderHint);
  if (voice) {
    utterance.voice = voice;
    utterance.lang = voice.lang || 'hi-IN';
  }

  currentSpeakingId = id;
  notifySpeakingListeners();

  utterance.onend = () => {
    if (currentSpeakingId === id) {
      currentSpeakingId = null;
      notifySpeakingListeners();
    }
  };

  utterance.onerror = () => {
    if (currentSpeakingId === id) {
      currentSpeakingId = null;
      notifySpeakingListeners();
    }
  };

  try {
    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    currentSpeakingId = null;
    notifySpeakingListeners();
    return false;
  }
}

export function testVoicePreset(presetId: VoiceCharacterId): boolean {
  const preset = getVoicePresetById(presetId);
  return speakHindi(preset.sampleLine, `voice-test-${preset.id}`, preset.id);
}

export function useVoiceGuide() {
  const [speakingId, setSpeakingId] = useState<string | null>(currentSpeakingId);
  const [selectedPresetId, setSelectedPresetState] = useState<VoiceCharacterId>(currentPresetId);

  useEffect(() => {
    const onSpeak: SpeakingListener = (nextId) => setSpeakingId(nextId);
    const onPreset: PresetListener = (nextPreset) => setSelectedPresetState(nextPreset);
    speakingListeners.add(onSpeak);
    presetListeners.add(onPreset);
    return () => {
      speakingListeners.delete(onSpeak);
      presetListeners.delete(onPreset);
    };
  }, []);

  const selectedPreset = getVoicePresetById(selectedPresetId);

  return {
    speakingId,
    isSpeakingAny: speakingId !== null,
    selectedPresetId,
    selectedPreset,
    selectPreset: setSelectedVoicePreset,
    testPreset: testVoicePreset,
    speak: speakHindi,
    stop: stopSpeaking,
  };
}
