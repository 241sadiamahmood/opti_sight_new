import { motion } from 'framer-motion';
import { Play, VolumeX } from 'lucide-react';
import { MEDIA_ASSETS } from '../../data/scenes';
import { CinematicImage } from '../common/CinematicImage';
import { OptiSightLogo } from '../common/OptiSightLogo';

interface OpeningCurtainProps {
  onStartWithAudio: () => void;
  onStartSilent: () => void;
}

export function OpeningCurtain({ onStartWithAudio, onStartSilent }: OpeningCurtainProps) {
  return (
    <motion.div
      className="fixed inset-0 z-50 bg-[#020711] flex items-center justify-center overflow-hidden"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.9, ease: [0.16, 1, 0.3, 1] } }}
    >
      {/* Subtle macro eye teaser beneath dark scrim */}
      <div className="absolute inset-0 opacity-28">
        <CinematicImage
          src={MEDIA_ASSETS.openingEye}
          alt="OptiSight AI macro eye backdrop"
          className="w-full h-full object-cover object-center scale-105"
        />
      </div>

      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(2,7,17,0.42) 0%, rgba(2,7,17,0.92) 72%, #020711 100%)',
        }}
      />

      <motion.div
        className="relative z-10 flex flex-col items-center text-center px-6 max-w-2xl"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1] }}
      >
        <OptiSightLogo size={78} className="mb-6" />

        <p className="text-xs tracking-[0.26em] uppercase text-[#62E5D6] mb-3 font-tabular">
          Hult Prize Pitch Experience · 4 Minutes · 12 Scenes
        </p>

        <h1 className="font-editorial text-5xl sm:text-6xl md:text-7xl font-medium text-white leading-[1.03] mb-3">
          OptiSight AI
        </h1>

        <p className="font-editorial text-2xl sm:text-3xl italic text-[#62E5D6]/90 mb-4">
          Beyond Vision
        </p>

        <p className="text-sm sm:text-base text-slate-300 font-light max-w-lg mb-8 leading-relaxed">
          AI-Assisted Diabetic Retinopathy Classification. Presented by Sadia Mahmood, MPhil Biotechnology,
          Dow University of Health Sciences.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onStartWithAudio}
            className="inline-flex items-center gap-2.5 px-7 py-3 rounded-lg bg-[#20D7E5] text-[#020711] text-sm font-medium hover:bg-[#62E5D6] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Begin Presentation</span>
          </button>

          <button
            type="button"
            onClick={onStartSilent}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-white/20 text-slate-200 text-sm font-medium hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap"
          >
            <VolumeX className="w-4 h-4" strokeWidth={1.6} />
            <span>Explore Silently</span>
          </button>
        </div>

        <p className="text-[11px] text-slate-500 mt-6 tracking-wide">
          Includes cinematic ambient music and optional voice narration · Arrow keys to navigate
        </p>
      </motion.div>
    </motion.div>
  );
}
