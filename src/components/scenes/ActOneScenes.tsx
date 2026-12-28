import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Clock, MapPin, Stethoscope, Layers } from 'lucide-react';
import { MEDIA_ASSETS, type SceneDefinition } from '../../data/scenes';
import { CinematicImage } from '../common/CinematicImage';
import { OptiSightLogo } from '../common/OptiSightLogo';
import { RetinalParticleField } from '../three/RetinalParticleField';
import { soundEngine } from '../../audio/soundEngine';

interface SceneProps {
  scene: SceneDefinition;
  isActive: boolean;
}

const EASE_CINEMA: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function Scene01OpeningEye({ isActive }: SceneProps) {
  const [eyelidOpen, setEyelidOpen] = useState(false);
  const [blinking, setBlinking] = useState(false);

  useEffect(() => {
    if (!isActive) return;
    setEyelidOpen(false);
    setBlinking(false);

    const openTimer = window.setTimeout(() => setEyelidOpen(true), 700);
    const blinkTimer = window.setTimeout(() => {
      setBlinking(true);
      soundEngine.playBlinkSfx();
      window.setTimeout(() => setBlinking(false), 260);
    }, 6200);
    const blinkTimer2 = window.setTimeout(() => {
      setBlinking(true);
      soundEngine.playBlinkSfx();
      window.setTimeout(() => setBlinking(false), 250);
    }, 11400);

    return () => {
      window.clearTimeout(openTimer);
      window.clearTimeout(blinkTimer);
      window.clearTimeout(blinkTimer2);
    };
  }, [isActive]);

  return (
    <div className="relative w-full h-full bg-[#020711] overflow-hidden flex items-center justify-center">
      {/* Macro eye with continuous portal zoom into the pupil */}
      <div className="absolute inset-0 flex items-center justify-center overflow-hidden">
        <div className="w-full h-full animate-iris-zoom">
          <CinematicImage
            src={MEDIA_ASSETS.openingEye}
            alt="Extreme macro close-up of a human eye with blue-grey iris and cyan light reflection"
            className="w-full h-full object-cover object-center opacity-95"
            fallbackLabel="The Opening Eye"
          />
        </div>
      </div>

      {/* Natural eyelid opening & closing shutters */}
      <motion.div
        className="absolute inset-x-0 top-0 h-1/2 bg-[#020711] origin-top pointer-events-none"
        initial={{ scaleY: 1 }}
        animate={{ scaleY: !eyelidOpen || blinking ? 1 : 0 }}
        transition={{ duration: blinking ? 0.14 : 1.9, ease: blinking ? 'easeInOut' : EASE_CINEMA }}
      />
      <motion.div
        className="absolute inset-x-0 bottom-0 h-1/2 bg-[#020711] origin-bottom pointer-events-none"
        initial={{ scaleY: 1 }}
        animate={{ scaleY: !eyelidOpen || blinking ? 1 : 0 }}
        transition={{ duration: blinking ? 0.14 : 1.9, ease: blinking ? 'easeInOut' : EASE_CINEMA }}
      />

      {/* Initial cyan glint appearing in total darkness */}
      <motion.div
        className="absolute w-3 h-3 rounded-full bg-[#20D7E5] pointer-events-none"
        style={{ boxShadow: '0 0 38px 14px rgba(32,215,229,0.55)' }}
        initial={{ opacity: 0, scale: 0.4 }}
        animate={{ opacity: eyelidOpen ? 0 : [0, 1, 0.7], scale: eyelidOpen ? 2.5 : 1 }}
        transition={{ duration: 0.9, ease: EASE_CINEMA }}
      />

      {/* Subtle atmospheric edge vignette & bottom scrim for typography contrast */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(2,7,17,0.08) 25%, rgba(2,7,17,0.82) 86%), linear-gradient(to top, rgba(2,7,17,0.9) 0%, rgba(2,7,17,0.18) 38%, rgba(2,7,17,0.5) 100%)',
        }}
      />

      {/* Editorial headline */}
      <motion.div
        className="relative z-10 max-w-4xl px-8 text-center mt-auto mb-28 sm:mb-32"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 2.0, duration: 1.2, ease: EASE_CINEMA }}
      >
        <p className="text-xs tracking-[0.26em] uppercase text-[#62E5D6]/90 mb-5 font-tabular">
          Scene 01 · Beyond Vision
        </p>
        <h1 className="font-editorial text-4xl sm:text-5xl md:text-6xl lg:text-[64px] font-medium leading-[1.08] tracking-[-0.01em] text-white">
          What if we could see the warning before vision is lost?
        </h1>
      </motion.div>
    </div>
  );
}

export function Scene02MeetAyesha() {
  return (
    <div className="relative w-full h-full bg-[#020711] overflow-hidden flex items-end">
      <div className="absolute inset-0 animate-ken-burns">
        <CinematicImage
          src={MEDIA_ASSETS.ayeshaCommunity}
          alt="Ayesha, a 31-year-old South Asian woman, standing calmly in a warm sunlit neighborhood street"
          className="w-full h-full object-cover object-top"
          fallbackLabel="Meet Ayesha"
        />
      </div>

      {/* Documentary warm-to-midnight measured scrim */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(to right, rgba(2,7,17,0.88) 0%, rgba(2,7,17,0.48) 44%, rgba(2,7,17,0.08) 75%), linear-gradient(to top, rgba(2,7,17,0.92) 0%, rgba(2,7,17,0.2) 35%, rgba(2,7,17,0.25) 100%)',
        }}
      />

      <motion.div
        className="relative z-10 max-w-2xl px-8 sm:px-14 md:px-20 pb-28 sm:pb-32"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.45, duration: 1.0, ease: EASE_CINEMA }}
      >
        <p className="text-xs tracking-[0.22em] uppercase text-[#62E5D6] mb-4 font-tabular">
          Scene 02 · A Human Story
        </p>
        <h2 className="font-editorial text-5xl sm:text-6xl md:text-7xl font-medium text-white leading-[1.04] mb-4">
          This is Ayesha.
        </h2>
        <p className="text-xl sm:text-2xl font-light text-slate-200/95 tracking-[-0.01em] max-w-xl">
          And her story represents a community.
        </p>
      </motion.div>
    </div>
  );
}

export function Scene03InvisibleThreat() {
  const [inspectMode, setInspectMode] = useState<'compare' | 'healthy' | 'dr'>('compare');

  return (
    <div className="relative w-full h-full bg-[#020711] overflow-hidden flex flex-col justify-center px-6 sm:px-12 lg:px-16 pb-24 pt-16">
      {/* Subtle midnight radial ambient lighting */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at 25% 50%, rgba(32,215,229,0.08) 0%, transparent 55%), radial-gradient(ellipse at 80% 50%, rgba(245,158,11,0.06) 0%, transparent 52%)',
        }}
      />

      <div className="relative z-10 w-full max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs tracking-[0.22em] uppercase text-[#62E5D6] mb-3 font-tabular">
              Scene 03 · Retinal Biology
            </p>
            <h2 className="font-editorial text-4xl sm:text-5xl md:text-[54px] font-medium text-white leading-[1.05]">
              Diabetic Retinopathy
            </h2>
            <p className="text-base sm:text-lg text-slate-300 mt-1.5 font-light">
              A silent threat to vision — progressive microvascular damage inside the retina.
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-[#061126] border border-white/10 rounded-lg self-start">
            {(
              [
                ['compare', 'Side by Side'],
                ['healthy', 'Healthy Retina'],
                ['dr', 'DR Features'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setInspectMode(key)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  inspectMode === key
                    ? 'bg-[#20D7E5]/15 text-[#62E5D6] border border-[#20D7E5]/40'
                    : 'text-slate-400 hover:text-white border border-transparent'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Anatomical Cross-Section + Clinical Fundus Comparison */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Left: Clean Scientific SVG Anatomical Cross-Section */}
          <motion.div
            className="lg:col-span-5 flex flex-col items-center justify-center p-5 bg-[#061126]/65 border border-white/10 rounded-xl"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.9, ease: EASE_CINEMA }}
          >
            <svg viewBox="0 0 360 220" className="w-full h-auto max-h-[220px]" aria-label="Anatomical cross-section of the human eye">
              <defs>
                <radialGradient id="eye-interior" cx="52%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#0E2447" />
                  <stop offset="80%" stopColor="#061126" />
                  <stop offset="100%" stopColor="#020711" />
                </radialGradient>
                <linearGradient id="retina-arc" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.9" />
                  <stop offset="100%" stopColor="#20D7E5" stopOpacity="0.7" />
                </linearGradient>
              </defs>

              {/* Sclera outer globe */}
              <circle cx="176" cy="110" r="82" fill="url(#eye-interior)" stroke="#62E5D6" strokeOpacity="0.45" strokeWidth="2" />
              {/* Cornea bulge */}
              <path
                d="M 102 74 C 76 86, 76 134, 102 146"
                fill="rgba(32,215,229,0.12)"
                stroke="#20D7E5"
                strokeWidth="2"
              />
              {/* Iris & crystalline lens */}
              <line x1="112" y1="68" x2="112" y2="94" stroke="#62E5D6" strokeWidth="4" strokeLinecap="round" />
              <line x1="112" y1="126" x2="112" y2="152" stroke="#62E5D6" strokeWidth="4" strokeLinecap="round" />
              <ellipse cx="128" cy="110" rx="11" ry="26" fill="rgba(224,251,255,0.22)" stroke="#E0FBFF" strokeOpacity="0.7" strokeWidth="1.2" />

              {/* Incoming light rays converging on retina */}
              <line x1="20" y1="90" x2="128" y2="92" stroke="#20D7E5" strokeOpacity="0.42" strokeWidth="1.2" strokeDasharray="4 4" />
              <line x1="20" y1="130" x2="128" y2="128" stroke="#20D7E5" strokeOpacity="0.42" strokeWidth="1.2" strokeDasharray="4 4" />
              <line x1="128" y1="92" x2="256" y2="110" stroke="#20D7E5" strokeOpacity="0.65" strokeWidth="1.2" />
              <line x1="128" y1="128" x2="256" y2="110" stroke="#20D7E5" strokeOpacity="0.65" strokeWidth="1.2" />

              {/* Inner Retina Lining (posterior curve) */}
              <path
                d="M 186 33 A 77 77 0 0 1 186 187"
                fill="none"
                stroke="url(#retina-arc)"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              {/* Optic nerve exit */}
              <path d="M 254 96 L 315 88 L 315 130 L 254 122" fill="#0B1F3A" stroke="#F59E0B" strokeOpacity="0.6" strokeWidth="1.4" />

              {/* Micro-vessel highlight ring on macula */}
              <circle cx="255" cy="110" r="10" fill="none" stroke="#F59E0B" strokeWidth="1.4" strokeDasharray="3 3" />

              {/* Minimal scientific labels */}
              <text x="58" y="64" fill="#94A3B8" fontSize="10" fontFamily="DM Sans, sans-serif">Cornea</text>
              <text x="115" y="42" fill="#94A3B8" fontSize="10" fontFamily="DM Sans, sans-serif">Lens</text>
              <text x="205" y="28" fill="#F59E0B" fontSize="10" fontWeight="500" fontFamily="DM Sans, sans-serif">Retina</text>
              <text x="275" y="148" fill="#94A3B8" fontSize="10" fontFamily="DM Sans, sans-serif">Optic nerve</text>
              <line x1="258" y1="100" x2="278" y2="66" stroke="#F59E0B" strokeOpacity="0.6" strokeWidth="1" />
              <text x="266" y="60" fill="#FCD34D" fontSize="10" fontFamily="DM Sans, sans-serif">Target region</text>
            </svg>
            <div className="w-full pt-3 mt-2 border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
              <span>Anatomical Cross-Section</span>
              <span className="text-[#62E5D6]">Microvascular focus</span>
            </div>
          </motion.div>

          {/* Right: Real Retinal Fundus Photographs */}
          <motion.div
            className={`lg:col-span-7 grid gap-5 ${
              inspectMode === 'compare' ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 max-w-md mx-auto w-full'
            }`}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.15, duration: 0.9, ease: EASE_CINEMA }}
          >
            {(inspectMode === 'compare' || inspectMode === 'healthy') && (
              <div className="flex flex-col items-center">
                <div className="relative w-full aspect-square max-w-[270px] rounded-full overflow-hidden border border-[#20D7E5]/35 bg-[#020711]">
                  <CinematicImage
                    src={MEDIA_ASSETS.fundusHealthy}
                    alt="Healthy human retinal fundus photograph showing clean blood vessels and optic disc"
                    className="w-full h-full object-cover"
                    fallbackLabel="Healthy Retina"
                  />
                </div>
                <div className="mt-4 text-center">
                  <p className="text-sm font-medium text-white">Healthy Retinal Fundus</p>
                  <p className="text-xs text-slate-400 mt-0.5">Clear optic disc and uniform vascular network</p>
                </div>
              </div>
            )}

            {(inspectMode === 'compare' || inspectMode === 'dr') && (
              <div className="flex flex-col items-center">
                <div className="relative w-full aspect-square max-w-[270px] rounded-full overflow-hidden border border-[#F59E0B]/55 bg-[#020711]">
                  <CinematicImage
                    src={MEDIA_ASSETS.fundusDR}
                    alt="Retinal fundus photograph illustrating diabetic retinopathy features including hemorrhages and microaneurysms"
                    className="w-full h-full object-cover"
                    fallbackLabel="Diabetic Retinopathy"
                  />
                  {/* Subtle calibrated marker rings indicating clinical features */}
                  <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100">
                    <circle cx="62" cy="39" r="6" fill="none" stroke="#F59E0B" strokeWidth="0.8" strokeDasharray="1.8 1.4" />
                    <circle cx="42" cy="64" r="5" fill="none" stroke="#F59E0B" strokeWidth="0.8" strokeDasharray="1.8 1.4" />
                    <circle cx="71" cy="54" r="7" fill="none" stroke="#FCD34D" strokeWidth="0.7" strokeOpacity="0.85" />
                  </svg>
                </div>
                <div className="mt-4 text-center">
                  <p className="text-sm font-medium text-[#FCD34D]">Diabetic Retinopathy Features</p>
                  <p className="text-xs text-slate-400 mt-0.5">Microaneurysms · Hemorrhages · Exudates</p>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}

const BARRIERS = [
  {
    icon: Stethoscope,
    title: 'Specialist Availability',
    text: 'Trained eye-care specialists are unevenly distributed across communities and regions.',
  },
  {
    icon: Clock,
    title: 'Time-Intensive Screening',
    text: 'Traditional retinal examination workflows can require long waits and repeat travel.',
  },
  {
    icon: Layers,
    title: 'Limited Screening Resources',
    text: 'Many community clinics lack access to compact imaging and triage support tools.',
  },
  {
    icon: MapPin,
    title: 'Geographic Accessibility',
    text: 'Distance and mobility challenges can delay routine examinations for people living with diabetes.',
  },
];

export function Scene04CommunityChallenge() {
  return (
    <div className="relative w-full h-full bg-[#020711] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
      {/* Left split: Ayesha contextual portrait */}
      <div className="relative hidden lg:block lg:col-span-5 overflow-hidden">
        <div className="absolute inset-0 animate-ken-burns">
          <CinematicImage
            src={MEDIA_ASSETS.ayeshaCommunity}
            alt="Ayesha in her neighborhood representing everyday community access barriers"
            className="w-full h-full object-cover object-top"
            fallbackLabel="Community Context"
          />
        </div>
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(to left, #020711 0%, rgba(2,7,17,0.35) 55%, rgba(2,7,17,0.2) 100%)',
          }}
        />
      </div>

      {/* Right split: Clean editorial framing of access barriers */}
      <div className="lg:col-span-7 flex flex-col justify-center px-6 sm:px-12 lg:px-16 pb-24 pt-16">
        <motion.div
          className="max-w-xl"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: EASE_CINEMA }}
        >
          <p className="text-xs tracking-[0.22em] uppercase text-[#62E5D6] mb-4 font-tabular">
            Scene 04 · The Community Challenge
          </p>
          <h2 className="font-editorial text-4xl sm:text-5xl md:text-[54px] font-medium text-white leading-[1.06] mb-2">
            The challenge is not just detection.
          </h2>
          <p className="font-editorial text-3xl sm:text-4xl text-[#20D7E5] italic mb-10">
            It is access.
          </p>

          <div className="divide-y divide-white/10 border-t border-b border-white/10">
            {BARRIERS.map(({ icon: Icon, title, text }, idx) => (
              <motion.div
                key={title}
                className="py-4 flex items-start gap-4"
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.25 + idx * 0.14, duration: 0.7, ease: EASE_CINEMA }}
              >
                <Icon className="w-5 h-5 text-[#62E5D6] shrink-0 mt-0.5" strokeWidth={1.5} />
                <div>
                  <h3 className="text-base font-medium text-white">{title}</h3>
                  <p className="text-sm text-slate-400 leading-relaxed mt-0.5">{text}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}

export function Scene05TheQuestion() {
  return (
    <div className="relative w-full h-full bg-[#020711] overflow-hidden flex items-center justify-center">
      <div className="absolute inset-0 animate-ken-burns">
        <CinematicImage
          src={MEDIA_ASSETS.ayeshaCloseup}
          alt="Close-up portrait of Ayesha looking directly into the camera against a dark background"
          className="w-full h-full object-cover object-top"
          fallbackLabel="Ayesha Close-up"
        />
      </div>

      {/* Low-key dramatic vignette keeping eyes sharply illuminated */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, rgba(2,7,17,0.08) 18%, rgba(2,7,17,0.88) 78%), linear-gradient(to top, rgba(2,7,17,0.96) 0%, rgba(2,7,17,0.35) 38%, rgba(2,7,17,0.45) 100%)',
        }}
      />

      <motion.div
        className="relative z-10 max-w-4xl px-8 text-center mt-auto mb-28 sm:mb-32"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7, duration: 1.15, ease: EASE_CINEMA }}
      >
        <p className="text-xs tracking-[0.26em] uppercase text-[#62E5D6]/90 mb-5 font-tabular">
          Scene 05 · The Turning Point
        </p>
        <h2 className="font-editorial text-4xl sm:text-5xl md:text-6xl font-medium text-white leading-[1.08]">
          What if technology could help bridge this gap?
        </h2>
      </motion.div>
    </div>
  );
}

export function Scene06OptiSightReveal() {
  return (
    <div className="relative w-full h-full bg-[#020711] overflow-hidden flex items-center justify-center">
      {/* Genuine 3D Three.js retinal particle field */}
      <div className="absolute inset-0">
        <RetinalParticleField mode="reveal" />
      </div>

      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(2,7,17,0.12) 0%, rgba(2,7,17,0.72) 85%)',
        }}
      />

      <div className="relative z-10 flex flex-col items-center text-center px-8 pb-12">
        <motion.div
          initial={{ opacity: 0, scale: 0.76, rotate: -14 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ duration: 1.4, ease: EASE_CINEMA }}
          className="mb-7"
        >
          <OptiSightLogo size={112} />
        </motion.div>

        <motion.p
          className="text-xs tracking-[0.3em] uppercase text-[#62E5D6] mb-4 font-tabular"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.55, duration: 0.8 }}
        >
          Introducing
        </motion.p>

        <motion.h1
          className="font-editorial text-6xl sm:text-7xl md:text-8xl font-medium tracking-[0.02em] text-white leading-none"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.75, duration: 1.0, ease: EASE_CINEMA }}
        >
          OptiSight AI
        </motion.h1>

        <motion.div
          className="w-24 h-px bg-gradient-to-r from-transparent via-[#20D7E5] to-transparent my-6"
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ delay: 1.05, duration: 0.9 }}
        />

        <motion.p
          className="text-lg sm:text-xl text-slate-200 font-light tracking-wide max-w-2xl"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.15, duration: 0.9 }}
        >
          Beyond Vision. Towards accessible retinal screening.
        </motion.p>
      </div>
    </div>
  );
}
