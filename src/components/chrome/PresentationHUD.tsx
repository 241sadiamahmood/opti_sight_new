import {
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  Volume2,
  VolumeX,
  Mic,
  MicOff,
  Maximize2,
  Minimize2,
  LayoutGrid,
  Subtitles,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { SCENES, TOTAL_DURATION_SEC, formatTimeMMSS, type SceneDefinition } from '../../data/scenes';

interface PresentationHUDProps {
  currentScene: SceneDefinition;
  currentIndex: number;
  elapsedTotalSec: number;
  isPlaying: boolean;
  narrationEnabled: boolean;
  narrationLoading: boolean;
  narrationSpeaking: boolean;
  musicEnabled: boolean;
  showCaptions: boolean;
  isFullscreen: boolean;
  hudCollapsed: boolean;
  fallbackNotice: string | null;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onJumpToScene: (index: number) => void;
  onToggleNarration: () => void;
  onToggleMusic: () => void;
  onToggleCaptions: () => void;
  onToggleFullscreen: () => void;
  onOpenOverview: () => void;
  onToggleHudCollapsed: () => void;
}

export function PresentationHUD({
  currentScene,
  currentIndex,
  elapsedTotalSec,
  isPlaying,
  narrationEnabled,
  narrationLoading,
  narrationSpeaking,
  musicEnabled,
  showCaptions,
  isFullscreen,
  hudCollapsed,
  fallbackNotice,
  onTogglePlay,
  onPrev,
  onNext,
  onJumpToScene,
  onToggleNarration,
  onToggleMusic,
  onToggleCaptions,
  onToggleFullscreen,
  onOpenOverview,
  onToggleHudCollapsed,
}: PresentationHUDProps) {
  const progressPct = Math.min(100, Math.max(0, (elapsedTotalSec / TOTAL_DURATION_SEC) * 100));

  return (
    <>
      {/* Minimal 3-Zone Top Bar */}
      <header
        className={`fixed top-0 inset-x-0 z-30 flex items-center justify-between gap-6 px-5 sm:px-8 h-14 transition-opacity duration-300 ${
          hudCollapsed ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
        style={{
          background: 'linear-gradient(to bottom, rgba(2,7,17,0.84) 0%, rgba(2,7,17,0) 100%)',
        }}
      >
        <span className="font-editorial text-xl font-medium tracking-wide text-white whitespace-nowrap shrink-0">
          OptiSight AI
        </span>

        <div className="hidden sm:flex items-center gap-2.5 text-xs text-slate-300 min-w-0">
          <span className="font-tabular text-[#62E5D6] shrink-0">
            {currentScene.code} / 12
          </span>
          <span aria-hidden="true" className="text-slate-600">
            ·
          </span>
          <span className="truncate">{currentScene.title}</span>
          <span aria-hidden="true" className="text-slate-600 hidden md:inline">
            ·
          </span>
          <span className="font-tabular text-slate-400 hidden md:inline shrink-0">
            {currentScene.timeRangeLabel}
          </span>
        </div>

        <button
          type="button"
          onClick={onOpenOverview}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md border border-white/15 bg-[#040B18]/80 text-xs font-medium text-slate-200 hover:border-[#20D7E5]/50 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <LayoutGrid className="w-3.5 h-3.5" strokeWidth={1.6} />
          <span>Scenes</span>
        </button>
      </header>

      {/* Optional Voiceover Captions Bar */}
      {showCaptions && !hudCollapsed && (
        <div
          className={`fixed left-1/2 -translate-x-1/2 z-20 max-w-2xl w-[92vw] text-center pointer-events-none transition-all duration-300 ${
            currentScene.id === 7 ? 'bottom-[156px]' : 'bottom-[92px]'
          }`}
        >
          <p className="inline-block px-4 py-2 rounded-lg bg-[#020711]/86 border border-white/10 text-xs sm:text-sm text-slate-100 leading-relaxed font-light">
            {currentScene.voiceover}
          </p>
          {fallbackNotice && narrationEnabled && (
            <div className="text-[10px] text-slate-400 mt-1">{fallbackNotice}</div>
          )}
        </div>
      )}

      {/* Collapse / Expand Controls Toggle tab */}
      <button
        type="button"
        onClick={onToggleHudCollapsed}
        title={hudCollapsed ? 'Show Controls (H)' : 'Hide Controls (H)'}
        aria-label={hudCollapsed ? 'Show Controls' : 'Hide Controls'}
        className={`fixed left-1/2 -translate-x-1/2 z-40 inline-flex items-center gap-1.5 px-3 py-1 rounded-t-md bg-[#040B18]/92 border border-b-0 border-white/15 text-[11px] text-slate-300 hover:text-white transition-all duration-300 cursor-pointer ${
          hudCollapsed ? 'bottom-0' : 'bottom-[68px]'
        }`}
      >
        {hudCollapsed ? (
          <>
            <ChevronUp className="w-3.5 h-3.5" />
            <span>Show Controls</span>
          </>
        ) : (
          <>
            <ChevronDown className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Hide</span>
          </>
        )}
      </button>

      {/* Unified Collapsible Bottom Control Dock (solid dark rgba, zero backdrop-blur over WebGL) */}
      <div
        className={`fixed bottom-3 left-1/2 -translate-x-1/2 z-30 w-[min(940px,95vw)] transition-transform duration-300 ease-out ${
          hudCollapsed ? 'translate-y-[130%] pointer-events-none' : 'translate-y-0'
        }`}
      >
        <div className="bg-[#040B18]/94 border border-white/15 rounded-xl px-3 sm:px-4 py-2.5 shadow-2xl">
          {/* Segmented 12-scene timeline bar */}
          <div className="flex items-center gap-1 mb-2" role="tablist" aria-label="Scene timeline">
            {SCENES.map((scene, idx) => {
              const isPast = idx < currentIndex;
              const isCurrent = idx === currentIndex;
              const segStart = scene.startSec;
              const segWidth = (scene.durationSec / TOTAL_DURATION_SEC) * 100;
              const segFill = isPast
                ? 100
                : isCurrent
                  ? Math.min(100, Math.max(0, ((elapsedTotalSec - segStart) / scene.durationSec) * 100))
                  : 0;
              return (
                <button
                  key={scene.id}
                  type="button"
                  role="tab"
                  aria-selected={isCurrent}
                  aria-label={`Jump to Scene ${scene.code}: ${scene.title}`}
                  title={`${scene.code} · ${scene.title} (${scene.timeRangeLabel})`}
                  onClick={() => onJumpToScene(idx)}
                  style={{ width: `${segWidth}%` }}
                  className="group relative h-2.5 flex items-center cursor-pointer"
                >
                  <span className="w-full h-[3px] bg-white/15 rounded-full overflow-hidden group-hover:h-[5px] transition-all">
                    <span
                      className="block h-full bg-[#20D7E5] transition-all duration-150"
                      style={{ width: `${segFill}%` }}
                    />
                  </span>
                </button>
              );
            })}
          </div>

          {/* Primary controls row */}
          <div className="flex items-center justify-between gap-2">
            {/* Transport controls */}
            <div className="flex items-center gap-1 sm:gap-2">
              <button
                type="button"
                onClick={onPrev}
                disabled={currentIndex === 0}
                aria-label="Previous scene"
                title="Previous (←)"
                className="p-1.5 rounded-md text-slate-300 hover:text-white hover:bg-white/10 disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onTogglePlay}
                aria-label={isPlaying ? 'Pause presentation' : 'Play presentation'}
                title={isPlaying ? 'Pause (Space)' : 'Play (Space)'}
                className="p-2 rounded-lg bg-[#20D7E5] text-[#020711] hover:bg-[#62E5D6] transition-colors cursor-pointer"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current" />}
              </button>

              <button
                type="button"
                onClick={onNext}
                disabled={currentIndex === SCENES.length - 1}
                aria-label="Next scene"
                title="Next (→)"
                className="p-1.5 rounded-md text-slate-300 hover:text-white hover:bg-white/10 disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>

              <span className="ml-1 text-[11px] sm:text-xs font-tabular text-slate-300 whitespace-nowrap">
                {formatTimeMMSS(elapsedTotalSec)} <span className="text-slate-600">/</span> 04:00
              </span>
            </div>

            {/* Subtle narration text state */}
            <div className="hidden md:flex items-center text-[11px] text-slate-400 truncate">
              {narrationEnabled && narrationLoading
                ? 'Preparing narration…'
                : narrationEnabled && narrationSpeaking
                  ? 'Narration active'
                  : `Phase ${currentScene.phase} · ${currentScene.phaseLabel}`}
            </div>

            {/* Utility audio / caption / fullscreen controls */}
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={onToggleNarration}
                aria-label={narrationEnabled ? 'Mute voice narration' : 'Enable voice narration'}
                title="Voice narration (N)"
                className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                  narrationEnabled
                    ? 'text-[#62E5D6] bg-[#20D7E5]/15'
                    : 'text-slate-400 hover:text-white hover:bg-white/10'
                }`}
              >
                {narrationEnabled ? <Mic className="w-4 h-4" strokeWidth={1.7} /> : <MicOff className="w-4 h-4" strokeWidth={1.7} />}
              </button>

              <button
                type="button"
                onClick={onToggleMusic}
                aria-label={musicEnabled ? 'Mute ambient score' : 'Enable ambient score'}
                title="Ambient music & SFX (M)"
                className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                  musicEnabled
                    ? 'text-[#62E5D6] bg-[#20D7E5]/15'
                    : 'text-slate-400 hover:text-white hover:bg-white/10'
                }`}
              >
                {musicEnabled ? <Volume2 className="w-4 h-4" strokeWidth={1.7} /> : <VolumeX className="w-4 h-4" strokeWidth={1.7} />}
              </button>

              <button
                type="button"
                onClick={onToggleCaptions}
                aria-label={showCaptions ? 'Hide narration captions' : 'Show narration captions'}
                title="Captions (C)"
                className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                  showCaptions
                    ? 'text-[#62E5D6] bg-[#20D7E5]/15'
                    : 'text-slate-400 hover:text-white hover:bg-white/10'
                }`}
              >
                <Subtitles className="w-4 h-4" strokeWidth={1.7} />
              </button>

              <button
                type="button"
                onClick={onToggleFullscreen}
                aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
                title="Fullscreen (F)"
                className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                {isFullscreen ? <Minimize2 className="w-4 h-4" strokeWidth={1.7} /> : <Maximize2 className="w-4 h-4" strokeWidth={1.7} />}
              </button>
            </div>
          </div>

          {/* Screen-reader live region progress */}
          <span className="sr-only">Presentation progress {Math.round(progressPct)} percent</span>
        </div>
      </div>
    </>
  );
}
