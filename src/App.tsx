import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { SCENES } from './data/scenes';
import { soundEngine } from './audio/soundEngine';
import { narrationManager } from './audio/narrationManager';
import { OpeningCurtain } from './components/chrome/OpeningCurtain';
import { PresentationHUD } from './components/chrome/PresentationHUD';
import { SceneNavigatorModal } from './components/chrome/SceneNavigatorModal';
import {
  Scene01OpeningEye,
  Scene02MeetAyesha,
  Scene03InvisibleThreat,
  Scene04CommunityChallenge,
  Scene05TheQuestion,
  Scene06OptiSightReveal,
} from './components/scenes/ActOneScenes';
import {
  Scene07HardwareConcept,
  Scene08AIEngine,
  Scene09ClassificationOutcomes,
  Scene10LiveApplication,
  Scene11FutureImpact,
  Scene12Finale,
} from './components/scenes/ActTwoScenes';

export default function App() {
  const [hasEntered, setHasEntered] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [sceneElapsedSec, setSceneElapsedSec] = useState(0);

  const [narrationEnabled, setNarrationEnabled] = useState(false);
  const [narrationLoading, setNarrationLoading] = useState(false);
  const [narrationSpeaking, setNarrationSpeaking] = useState(false);
  const [musicEnabled, setMusicEnabled] = useState(false);
  const [showCaptions, setShowCaptions] = useState(true);
  const [hudCollapsed, setHudCollapsed] = useState(false);
  const [overviewOpen, setOverviewOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [fallbackNotice, setFallbackNotice] = useState<string | null>(null);

  const narrationEndedRef = useRef(true);
  const touchStartXRef = useRef<number | null>(null);

  const currentScene = SCENES[currentIndex];
  const elapsedTotalSec = currentScene.startSec + Math.min(sceneElapsedSec, currentScene.durationSec);

  // Wire narration manager callbacks once
  useEffect(() => {
    narrationManager.setCallbacks({
      onSpeakingChange: setNarrationSpeaking,
      onLoadingChange: setNarrationLoading,
      onFallbackNotice: setFallbackNotice,
      onEnded: () => {
        narrationEndedRef.current = true;
      },
    });
    return () => {
      narrationManager.stop();
      soundEngine.stopHeartbeat();
    };
  }, []);

  // Sync fullscreen status
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const goToScene = useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(SCENES.length - 1, index));
      setCurrentIndex(clamped);
      setSceneElapsedSec(0);
      if (hasEntered) {
        const nextScene = SCENES[clamped];
        soundEngine.setPhase(nextScene.phase);
        soundEngine.playTransitionSfx(nextScene.id);
      }
    },
    [hasEntered],
  );

  const handleNext = useCallback(() => {
    setCurrentIndex((prev) => {
      if (prev >= SCENES.length - 1) {
        setIsPlaying(false);
        return prev;
      }
      const nextIdx = prev + 1;
      setSceneElapsedSec(0);
      if (hasEntered) {
        soundEngine.setPhase(SCENES[nextIdx].phase);
        soundEngine.playTransitionSfx(SCENES[nextIdx].id);
      }
      return nextIdx;
    });
  }, [hasEntered]);

  const handlePrev = useCallback(() => {
    setCurrentIndex((prev) => {
      if (prev <= 0) return prev;
      const prevIdx = prev - 1;
      setSceneElapsedSec(0);
      if (hasEntered) {
        soundEngine.setPhase(SCENES[prevIdx].phase);
        soundEngine.playTransitionSfx(SCENES[prevIdx].id);
      }
      return prevIdx;
    });
  }, [hasEntered]);

  const handleStartWithAudio = () => {
    setHasEntered(true);
    setMusicEnabled(true);
    setNarrationEnabled(true);
    setIsPlaying(true);
    setSceneElapsedSec(0);
    soundEngine.unlockAndEnable(SCENES[0].phase, true);
    narrationManager.setEnabled(true);
  };

  const handleStartSilent = () => {
    setHasEntered(true);
    setMusicEnabled(false);
    setNarrationEnabled(false);
    setIsPlaying(false);
    setSceneElapsedSec(0);
    soundEngine.setEnabled(false);
    narrationManager.setEnabled(false);
  };

  const togglePlay = useCallback(() => {
    setIsPlaying((prev) => {
      const next = !prev;
      soundEngine.setPlaying(next);
      if (narrationEnabled) {
        if (next) narrationManager.resume();
        else narrationManager.pause();
      }
      return next;
    });
  }, [narrationEnabled]);

  const toggleMusic = useCallback(() => {
    setMusicEnabled((prev) => {
      const next = !prev;
      soundEngine.setEnabled(next);
      if (next && currentScene.id === 1 && isPlaying) {
        soundEngine.startHeartbeat();
      }
      return next;
    });
  }, [currentScene.id, isPlaying]);

  const toggleNarration = useCallback(() => {
    setNarrationEnabled((prev) => {
      const next = !prev;
      narrationManager.setEnabled(next);
      if (next && hasEntered) {
        narrationEndedRef.current = false;
        void narrationManager.playScene(currentScene.id, currentScene.voiceover, currentScene.voiceStyle);
      } else {
        narrationEndedRef.current = true;
      }
      return next;
    });
  }, [hasEntered, currentScene]);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      void document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      void document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  // Scene entry audio orchestration (heartbeat for Scene 01, TTS playback + prefetch next)
  useEffect(() => {
    if (!hasEntered) return;

    soundEngine.setPhase(currentScene.phase);
    if (currentScene.id === 1 && musicEnabled && isPlaying) {
      soundEngine.startHeartbeat();
    } else {
      soundEngine.stopHeartbeat();
    }

    if (narrationEnabled) {
      narrationEndedRef.current = false;
      void narrationManager.playScene(currentScene.id, currentScene.voiceover, currentScene.voiceStyle);
      // Warm-cache the upcoming scene's narration in parallel
      const nextScene = SCENES[currentIndex + 1];
      if (nextScene) {
        void narrationManager.prefetch(nextScene.id, nextScene.voiceover, nextScene.voiceStyle);
      }
    } else {
      narrationEndedRef.current = true;
    }
  }, [hasEntered, currentIndex, narrationEnabled]); // eslint-disable-line react-hooks/exhaustive-deps

  // Smooth 100ms presentation timeline loop
  useEffect(() => {
    if (!hasEntered || !isPlaying || overviewOpen) return;

    const interval = window.setInterval(() => {
      setSceneElapsedSec((prev) => {
        const next = prev + 0.1;
        const duration = SCENES[currentIndex].durationSec;
        const readyToAdvance =
          next >= duration && (!narrationEnabled || narrationEndedRef.current || next >= duration + 8);
        if (readyToAdvance) {
          if (currentIndex < SCENES.length - 1) {
            const nextIdx = currentIndex + 1;
            setCurrentIndex(nextIdx);
            soundEngine.setPhase(SCENES[nextIdx].phase);
            soundEngine.playTransitionSfx(SCENES[nextIdx].id);
            return 0;
          } else {
            setIsPlaying(false);
            soundEngine.setPlaying(false);
            return duration;
          }
        }
        return next;
      });
    }, 100);

    return () => window.clearInterval(interval);
  }, [hasEntered, isPlaying, overviewOpen, currentIndex, narrationEnabled]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!hasEntered) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleStartWithAudio();
        }
        return;
      }

      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      if (e.key === 'Escape') {
        if (overviewOpen) setOverviewOpen(false);
        return;
      }
      if (overviewOpen) return;

      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        handlePrev();
      } else if (e.key === ' ') {
        e.preventDefault();
        togglePlay();
      } else if (e.key.toLowerCase() === 'm') {
        toggleMusic();
      } else if (e.key.toLowerCase() === 'n') {
        toggleNarration();
      } else if (e.key.toLowerCase() === 'c') {
        setShowCaptions((v) => !v);
      } else if (e.key.toLowerCase() === 'f') {
        toggleFullscreen();
      } else if (e.key.toLowerCase() === 'g') {
        setOverviewOpen((v) => !v);
      } else if (e.key.toLowerCase() === 'h') {
        setHudCollapsed((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [hasEntered, overviewOpen, handleNext, handlePrev, togglePlay, toggleMusic, toggleNarration, toggleFullscreen]);

  // Touch swipe navigation on mobile/tablet (skip swipes inside the 3D device scene)
  const onTouchStart = (e: React.TouchEvent) => {
    if (currentScene.id === 7) return;
    touchStartXRef.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null || currentScene.id === 7) return;
    const dx = e.changedTouches[0].clientX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(dx) > 65) {
      if (dx < 0) handleNext();
      else handlePrev();
    }
  };

  const renderScene = (sceneId: number) => {
    switch (sceneId) {
      case 1:
        return <Scene01OpeningEye scene={currentScene} isActive={hasEntered && currentScene.id === 1} />;
      case 2:
        return <Scene02MeetAyesha />;
      case 3:
        return <Scene03InvisibleThreat />;
      case 4:
        return <Scene04CommunityChallenge />;
      case 5:
        return <Scene05TheQuestion />;
      case 6:
        return <Scene06OptiSightReveal />;
      case 7:
        return <Scene07HardwareConcept />;
      case 8:
        return <Scene08AIEngine />;
      case 9:
        return <Scene09ClassificationOutcomes />;
      case 10:
        return <Scene10LiveApplication />;
      case 11:
        return <Scene11FutureImpact />;
      case 12:
        return <Scene12Finale isActive={hasEntered && currentScene.id === 12} />;
      default:
        return <Scene01OpeningEye scene={currentScene} isActive={false} />;
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <main
        className="relative w-full h-[100dvh] bg-[#020711] text-[#F8FAFC] overflow-hidden select-none"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        {/* Subtle film grain layer */}
        <div className="fixed inset-0 z-10 pointer-events-none cinema-grain opacity-45" aria-hidden="true" />

        {/* Active Cinematic Scene Stage with cross-dissolve transitions */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentScene.id}
            className="w-full h-full"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
          >
            {renderScene(currentScene.id)}
          </motion.div>
        </AnimatePresence>

        {/* Opening Title Curtain */}
        <AnimatePresence>
          {!hasEntered && (
            <OpeningCurtain
              onStartWithAudio={handleStartWithAudio}
              onStartSilent={handleStartSilent}
            />
          )}
        </AnimatePresence>

        {/* Minimal Presentation Controls & Collapsible Bottom Dock */}
        {hasEntered && (
          <PresentationHUD
            currentScene={currentScene}
            currentIndex={currentIndex}
            elapsedTotalSec={elapsedTotalSec}
            isPlaying={isPlaying}
            narrationEnabled={narrationEnabled}
            narrationLoading={narrationLoading}
            narrationSpeaking={narrationSpeaking}
            musicEnabled={musicEnabled}
            showCaptions={showCaptions}
            isFullscreen={isFullscreen}
            hudCollapsed={hudCollapsed}
            fallbackNotice={fallbackNotice}
            onTogglePlay={togglePlay}
            onPrev={handlePrev}
            onNext={handleNext}
            onJumpToScene={goToScene}
            onToggleNarration={toggleNarration}
            onToggleMusic={toggleMusic}
            onToggleCaptions={() => setShowCaptions((v) => !v)}
            onToggleFullscreen={toggleFullscreen}
            onOpenOverview={() => setOverviewOpen(true)}
            onToggleHudCollapsed={() => setHudCollapsed((v) => !v)}
          />
        )}

        {/* 12-Scene Storyboard Navigator Modal */}
        <AnimatePresence>
          {overviewOpen && (
            <SceneNavigatorModal
              currentIndex={currentIndex}
              onSelect={goToScene}
              onClose={() => setOverviewOpen(false)}
            />
          )}
        </AnimatePresence>
      </main>
    </MotionConfig>
  );
}
