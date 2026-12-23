import { Pause, Play, SkipForward, Snowflake, Volume2, VolumeX } from 'lucide-react';
import { HOLIDAY_TRACKS } from '../lib/audio';

interface MusicBarProps {
  isPlaying: boolean;
  trackIndex: number;
  volume: number;
  snowEnabled: boolean;
  onTogglePlay: () => void;
  onNextTrack: () => void;
  onVolumeChange: (val: number) => void;
  onToggleSnow: () => void;
}

export default function MusicBar({
  isPlaying,
  trackIndex,
  volume,
  snowEnabled,
  onTogglePlay,
  onNextTrack,
  onVolumeChange,
  onToggleSnow,
}: MusicBarProps) {
  const track = HOLIDAY_TRACKS[trackIndex] || HOLIDAY_TRACKS[0];

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#F5EFE2]/12 bg-[#0C1D17]/80 px-3.5 py-2 backdrop-blur-md">
      <button
        type="button"
        onClick={onTogglePlay}
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E2B45A] text-[#17120A] transition-colors hover:bg-[#ECC473] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFF0C4]"
        aria-label={isPlaying ? 'Pause holiday music' : 'Play holiday music'}
      >
        {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="ml-0.5 h-3.5 w-3.5" />}
      </button>

      <div className="min-w-0 max-w-[190px] flex-1">
        <p className="truncate text-xs font-medium text-[#FFF8EA]">{track.title}</p>
        <p className="text-[11px] text-[#E8DEC8]/65">
          {isPlaying ? 'Music box playing' : 'Holiday music'}
        </p>
      </div>

      <button
        type="button"
        onClick={onNextTrack}
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#E8DEC8]/80 transition-colors hover:bg-[#F5EFE2]/10 hover:text-[#FFF8EA]"
        aria-label="Next carol"
        title="Next carol"
      >
        <SkipForward className="h-3.5 w-3.5" />
      </button>

      <div className="hidden items-center gap-2 sm:flex">
        <button
          type="button"
          onClick={() => onVolumeChange(volume > 0 ? 0 : 0.42)}
          className="text-[#E8DEC8]/75 transition-colors hover:text-[#FFF8EA]"
          aria-label={volume > 0 ? 'Mute music' : 'Unmute music'}
        >
          {volume > 0 ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
        </button>
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={volume}
          onChange={(e) => onVolumeChange(Number(e.target.value))}
          aria-label="Music volume"
          className="h-1 w-16 cursor-pointer appearance-none rounded-full bg-[#F5EFE2]/20 accent-[#E2B45A]"
        />
      </div>

      <button
        type="button"
        onClick={onToggleSnow}
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${
          snowEnabled
            ? 'bg-[#F5EFE2]/12 text-[#DCEFF9]'
            : 'text-[#E8DEC8]/50 hover:bg-[#F5EFE2]/10 hover:text-[#FFF8EA]'
        }`}
        aria-label={snowEnabled ? 'Hide falling snow' : 'Show falling snow'}
        title={snowEnabled ? 'Hide snow' : 'Show snow'}
      >
        <Snowflake className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
