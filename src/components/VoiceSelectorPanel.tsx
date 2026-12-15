import React from 'react';
import { Volume2, VolumeX, Check, Sparkles } from 'lucide-react';
import { VOICE_CHARACTERS, useVoiceGuide } from '../utils/voiceGuide';

interface VoiceSelectorPanelProps {
  compact?: boolean;
}

export function VoiceSelectorPanel({ compact = false }: VoiceSelectorPanelProps) {
  const { selectedPresetId, speakingId, selectPreset, testPreset } = useVoiceGuide();

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#C99A2E] shrink-0" />
          <p className="text-sm font-bold">हिंदी वॉइस असिस्टेंट (9 खास आवाजें)</p>
        </div>
        <span className="text-[11px] font-semibold text-[#9A6F10] dark:text-[#E8C25B]">
          फ्री hi-IN वॉइस
        </span>
      </div>

      <div className={`grid gap-2 ${compact ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'}`}>
        {VOICE_CHARACTERS.map((voice, idx) => {
          const isSelected = selectedPresetId === voice.id;
          const isTesting = speakingId === `voice-test-${voice.id}`;
          return (
            <div
              key={voice.id}
              className={`rounded-xl border p-2.5 flex items-center justify-between gap-2 transition ${
                isSelected
                  ? 'bg-[#0B1F3A] dark:bg-[#C99A2E] brown:bg-[#3B2214] text-white dark:text-[#061326] border-[#0B1F3A] dark:border-[#C99A2E]'
                  : 'bg-slate-50 dark:bg-[#081426] brown:bg-[#F3E8D8] border-slate-200 dark:border-slate-700 brown:border-[#D9C3A9]'
              }`}
            >
              <button
                type="button"
                onClick={() => selectPreset(voice.id)}
                className="flex-1 min-h-[44px] text-left flex items-center gap-2.5 min-w-0 cursor-pointer"
              >
                <span
                  className={`w-6 h-6 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0 tabular-nums ${
                    isSelected
                      ? 'bg-[#C99A2E] text-[#061326] dark:bg-[#0B1F3A] dark:text-white'
                      : 'bg-white dark:bg-[#0D1D34] text-[#0B1F3A] dark:text-[#E8C25B] border border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {isSelected ? <Check className="w-3.5 h-3.5" /> : idx + 1}
                </span>
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-bold truncate">{voice.name}</div>
                  <div
                    className={`text-[11px] truncate ${
                      isSelected
                        ? 'text-slate-200 dark:text-[#061326]/80'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {voice.desc} · pitch {voice.pitch} · rate {voice.rate}
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  selectPreset(voice.id);
                  testPreset(voice.id);
                }}
                aria-label={`${voice.name} टेस्ट करें`}
                className={`min-h-[40px] px-2.5 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1 shrink-0 transition cursor-pointer ${
                  isTesting
                    ? 'bg-red-600 text-white'
                    : isSelected
                    ? 'bg-white/15 hover:bg-white/25 text-[#F5D98B] dark:bg-[#0B1F3A] dark:text-white'
                    : 'bg-white dark:bg-[#0D1D34] border border-slate-200 dark:border-slate-700 text-[#0B1F3A] dark:text-[#E8C25B] hover:border-[#C99A2E]'
                }`}
              >
                {isTesting ? (
                  <>
                    <VolumeX className="w-3.5 h-3.5 pointer-events-none animate-pulse" />
                    <span>रुकें</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-3.5 h-3.5 pointer-events-none" />
                    <span>टेस्ट</span>
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
