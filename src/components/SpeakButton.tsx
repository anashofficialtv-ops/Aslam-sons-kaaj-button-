import React from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { useVoiceGuide } from '../utils/voiceGuide';

interface SpeakButtonProps {
  id: string;
  text: string;
  label?: string;
  size?: 'sm' | 'md';
  tone?: 'light' | 'dark' | 'gold';
  className?: string;
}

export function SpeakButton({
  id,
  text,
  label = 'हिंदी में सुनें',
  size = 'sm',
  tone = 'light',
  className = '',
}: SpeakButtonProps) {
  const { speakingId, speak } = useVoiceGuide();
  const isPlaying = speakingId === id;

  const sizeClass =
    size === 'md'
      ? 'min-h-[44px] min-w-[44px] px-2.5'
      : 'min-h-[38px] min-w-[38px] px-2';

  const toneClass = isPlaying
    ? 'bg-[#C99A2E] text-[#061326] border-[#C99A2E] ring-2 ring-[#C99A2E]/40'
    : tone === 'dark'
    ? 'bg-white/15 hover:bg-white/25 text-[#F5D98B] border-white/25'
    : tone === 'gold'
    ? 'bg-[#0B1F3A]/15 hover:bg-[#0B1F3A]/25 text-[#061326] border-[#061326]/20'
    : 'bg-slate-100 dark:bg-[#081426] brown:bg-[#EFE2D0] hover:border-[#C99A2E] text-[#0B1F3A] dark:text-[#E8C25B] brown:text-[#3B2214] border-slate-200 dark:border-slate-700 brown:border-[#CFAF8E]';

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        e.preventDefault();
        speak(text, id);
      }}
      aria-label={isPlaying ? 'आवाज़ बंद करें' : label}
      title={isPlaying ? 'आवाज़ रोकें' : label}
      className={`relative z-20 inline-flex items-center justify-center rounded-xl border transition shrink-0 cursor-pointer touch-manipulation ${sizeClass} ${toneClass} ${className}`}
    >
      {isPlaying ? (
        <VolumeX className="w-4 h-4 pointer-events-none animate-pulse" />
      ) : (
        <Volume2 className="w-4 h-4 pointer-events-none" />
      )}
    </button>
  );
}
