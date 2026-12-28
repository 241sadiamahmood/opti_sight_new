import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ExternalLink, ArrowRight, Upload, CheckCircle2, AlertTriangle, Rotate3d } from 'lucide-react';
import { MEDIA_ASSETS, STREAMLIT_APP_URL } from '../../data/scenes';
import { CinematicImage } from '../common/CinematicImage';
import { OptiSightLogo } from '../common/OptiSightLogo';
import { PortableDeviceViewer, type DeviceViewPreset } from '../three/PortableDeviceViewer';
import { RetinalParticleField } from '../three/RetinalParticleField';
import { soundEngine } from '../../audio/soundEngine';

const EASE_CINEMA: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function Scene07HardwareConcept() {
  const [preset, setPreset] = useState<DeviceViewPreset>('hero');
  const [exploded, setExploded] = useState(0);
  const [showContext, setShowContext] = useState(false);

  const handlePreset = (next: DeviceViewPreset) => {
    setPreset(next);
    setShowContext(false);
    setExploded(next === 'exploded' ? 1 : 0);
  };

  return (
    <div className="relative w-full h-full bg-[#020711] overflow-hidden">
      {/* Studio radial spotlight backdrop behind the 3D device */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at 50% 48%, rgba(16,44,84,0.52) 0%, rgba(6,17,38,0.65) 45%, #020711 85%)',
        }}
      />

      {/* Full-viewport unobstructed 3D WebGL stage */}
      <div className="absolute inset-0">
        {showContext ? (
          <div className="relative w-full h-full">
            <CinematicImage
              src={MEDIA_ASSETS.ayeshaClinic}
              alt="Ayesha in a conceptual community screening environment"
              className="w-full h-full object-cover object-center"
              fallbackLabel="Community Screening Context"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(to top, rgba(2,7,17,0.92) 0%, rgba(2,7,17,0.28) 50%, rgba(2,7,17,0.65) 100%)',
              }}
            />
            <div className="absolute inset-0 flex items-center justify-center px-6">
              <div className="max-w-lg text-center bg-[#020711]/88 border border-[#20D7E5]/30 rounded-xl p-6">
                <p className="text-xs tracking-[0.2em] uppercase text-[#62E5D6] mb-2">
                  Conceptual Screening Context
                </p>
                <p className="font-editorial text-2xl sm:text-3xl text-white leading-snug mb-3">
                  Bringing portable image capture closer to community clinics.
                </p>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Illustrative concept showing how a handheld retinal imaging unit could feed images directly
                  into an AI-assisted triage workflow. Not a live clinical deployment.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <PortableDeviceViewer
            preset={preset}
            explodedAmount={exploded}
            onUserInteract={() => {
              // Keep user in control without fighting camera drag
            }}
          />
        )}
      </div>

      {/* Minimal top-left editorial headline (leaves center 100% open) */}
      <div className="absolute top-16 left-6 sm:left-12 z-10 max-w-md pointer-events-none">
        <p className="text-xs tracking-[0.22em] uppercase text-[#62E5D6] mb-2 font-tabular">
          Scene 07 · Conceptual Hardware Visualisation
        </p>
        <h2 className="font-editorial text-3xl sm:text-4xl md:text-[42px] font-medium text-white leading-[1.05]">
          Portable Retinal Imaging
        </h2>
        <p className="text-xs sm:text-sm text-slate-300 mt-1.5 font-light">
          Designed with accessibility in mind · Prototype concept, not clinically validated.
        </p>
      </div>

      {/* Bottom-centered inline 3D inspection toolbar (solid dark rgba, NO backdrop-blur over WebGL) */}
      <div className="absolute bottom-24 left-1/2 -translate-x-1/2 z-20 flex flex-wrap items-center justify-center gap-2 sm:gap-3 px-4 py-2.5 bg-[#040D1E]/92 border border-white/15 rounded-xl max-w-[94vw]">
        <div className="flex items-center gap-1">
          {(
            [
              ['hero', 'Hero Shot'],
              ['optics', 'Optics'],
              ['exploded', 'Exploded 3D'],
              ['side', 'Display Side'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => handlePreset(id)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                !showContext && preset === id
                  ? 'bg-[#20D7E5]/20 text-[#62E5D6] border border-[#20D7E5]/50'
                  : 'text-slate-300 hover:text-white border border-transparent'
              }`}
            >
              {label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setShowContext((v) => !v)}
            className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              showContext
                ? 'bg-[#20D7E5]/20 text-[#62E5D6] border border-[#20D7E5]/50'
                : 'text-slate-300 hover:text-white border border-transparent'
            }`}
          >
            Clinic Context
          </button>
        </div>

        {!showContext && (
          <div className="flex items-center gap-2.5 pl-2 border-l border-white/15">
            <span className="text-[11px] text-slate-400 whitespace-nowrap">Explode</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={exploded}
              onChange={(e) => {
                const v = Number(e.target.value);
                setExploded(v);
                if (v > 0.65 && preset !== 'exploded') setPreset('exploded');
                else if (v <= 0.15 && preset === 'exploded') setPreset('hero');
              }}
              aria-label="Exploded 3D view amount"
              className="cinema-slider w-20 sm:w-28"
            />
            <Rotate3d className="w-3.5 h-3.5 text-[#62E5D6] shrink-0" strokeWidth={1.6} />
          </div>
        )}
      </div>
    </div>
  );
}

const PIPELINE_STEPS = [
  { num: '01', title: 'Retinal Fundus Image Acquisition', detail: 'High-resolution circular retinal photograph input' },
  { num: '02', title: 'Image Preprocessing', detail: 'Normalization, resizing, and optical region framing' },
  { num: '03', title: 'Deep-Learning Feature Extraction', detail: 'Transfer learning & convolutional pattern analysis' },
  { num: '04', title: 'Binary Classification', detail: 'Non-referable (Class 0) vs. Referable DR (Class 1)' },
];

export function Scene08AIEngine() {
  const [activeStage, setActiveStage] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setActiveStage((prev) => (prev + 1) % 4);
    }, 3600);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="relative w-full h-full bg-[#020711] overflow-hidden flex flex-col justify-center px-6 sm:px-12 lg:px-16 pb-24 pt-16">
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, rgba(32,215,229,0.09) 0%, transparent 62%)',
        }}
      />

      <div className="relative z-10 w-full max-w-6xl mx-auto">
        <div className="mb-10 max-w-3xl">
          <p className="text-xs tracking-[0.22em] uppercase text-[#62E5D6] mb-3 font-tabular">
            Scene 08 · Scientific Architecture
          </p>
          <h2 className="font-editorial text-4xl sm:text-5xl md:text-[52px] font-medium text-white leading-[1.06]">
            From Retinal Image to AI-Assisted Classification
          </h2>
        </div>

        {/* Visual CNN Pipeline Diagram */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center bg-[#061126]/65 border border-white/10 rounded-xl p-6 sm:p-8 mb-8">
          {/* Input Fundus Thumbnail */}
          <div className="lg:col-span-3 flex flex-col items-center">
            <div className="relative w-36 h-36 sm:w-44 sm:h-44 rounded-full overflow-hidden border border-[#20D7E5]/45 bg-[#020711]">
              <CinematicImage
                src={MEDIA_ASSETS.fundusHealthy}
                alt="Retinal fundus photograph entering the deep learning pipeline"
                className="w-full h-full object-cover"
                fallbackLabel="Fundus Input"
              />
              {/* Scanning cyan beam */}
              <div
                className="absolute inset-x-0 h-14 animate-scan-beam pointer-events-none"
                style={{
                  background:
                    'linear-gradient(to bottom, transparent, rgba(32,215,229,0.55), transparent)',
                }}
              />
            </div>
            <span className="text-xs text-slate-300 mt-3 font-tabular">Fundus Input</span>
          </div>

          {/* Animated Convolutional Neural Network SVG */}
          <div className="lg:col-span-6 flex items-center justify-center">
            <svg viewBox="0 0 420 190" className="w-full h-auto max-h-[190px]" aria-label="Convolutional neural network feature extraction visualization">
              <defs>
                <linearGradient id="cnn-link" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#20D7E5" stopOpacity="0.18" />
                  <stop offset="50%" stopColor="#62E5D6" stopOpacity="0.65" />
                  <stop offset="100%" stopColor="#20D7E5" stopOpacity="0.18" />
                </linearGradient>
              </defs>

              {/* Connecting lines across 4 conceptual layers */}
              {[0, 1, 2, 3, 4].map((y1) =>
                [0, 1, 2, 3].map((y2) => (
                  <line
                    key={`a-${y1}-${y2}`}
                    x1="56"
                    y1={30 + y1 * 32}
                    x2="156"
                    y2={42 + y2 * 34}
                    stroke="#20D7E5"
                    strokeOpacity={activeStage === 1 || activeStage === 2 ? 0.38 : 0.14}
                    strokeWidth="1"
                  />
                )),
              )}
              {[0, 1, 2, 3].map((y1) =>
                [0, 1, 2].map((y2) => (
                  <line
                    key={`b-${y1}-${y2}`}
                    x1="156"
                    y1={42 + y1 * 34}
                    x2="264"
                    y2={58 + y2 * 36}
                    stroke="#62E5D6"
                    strokeOpacity={activeStage === 2 ? 0.55 : 0.16}
                    strokeWidth="1"
                  />
                )),
              )}
              {[0, 1, 2].map((y1) =>
                [0, 1].map((y2) => (
                  <line
                    key={`c-${y1}-${y2}`}
                    x1="264"
                    y1={58 + y1 * 36}
                    x2="366"
                    y2={72 + y2 * 46}
                    stroke={y2 === 1 ? '#F59E0B' : '#20D7E5'}
                    strokeOpacity={activeStage === 3 ? 0.65 : 0.18}
                    strokeWidth="1.2"
                    strokeDasharray="6 6"
                    className="animate-data-flow"
                  />
                )),
              )}

              {/* Layer 1: Preprocessing */}
              {[0, 1, 2, 3, 4].map((i) => (
                <rect
                  key={`l1-${i}`}
                  x="44"
                  y={20 + i * 32}
                  width="24"
                  height="20"
                  rx="3"
                  fill={activeStage === 1 ? 'rgba(32,215,229,0.28)' : '#0B1A36'}
                  stroke="#20D7E5"
                  strokeOpacity={activeStage === 1 ? 0.95 : 0.45}
                />
              ))}

              {/* Layer 2: Conv Blocks */}
              {[0, 1, 2, 3].map((i) => (
                <rect
                  key={`l2-${i}`}
                  x="144"
                  y={30 + i * 34}
                  width="24"
                  height="24"
                  rx="4"
                  fill={activeStage === 2 ? 'rgba(98,229,214,0.3)' : '#0B1A36'}
                  stroke="#62E5D6"
                  strokeOpacity={activeStage === 2 ? 0.95 : 0.45}
                />
              ))}

              {/* Layer 3: Transfer Learning Representations */}
              {[0, 1, 2].map((i) => (
                <circle
                  key={`l3-${i}`}
                  cx="264"
                  cy={58 + i * 36}
                  r="12"
                  fill={activeStage === 2 ? 'rgba(32,215,229,0.28)' : '#0B1A36'}
                  stroke="#20D7E5"
                  strokeWidth="1.4"
                />
              ))}

              {/* Layer 4: Binary Output Nodes */}
              <circle
                cx="366"
                cy="72"
                r="14"
                fill={activeStage === 3 ? 'rgba(32,215,229,0.35)' : '#0B1A36'}
                stroke="#20D7E5"
                strokeWidth="1.6"
              />
              <text x="366" y="76" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontFamily="IBM Plex Mono, monospace">
                0
              </text>

              <circle
                cx="366"
                cy="118"
                r="14"
                fill={activeStage === 3 ? 'rgba(245,158,11,0.32)' : '#0B1A36'}
                stroke="#F59E0B"
                strokeWidth="1.6"
              />
              <text x="366" y="122" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontFamily="IBM Plex Mono, monospace">
                1
              </text>

              {/* Layer labels */}
              <text x="56" y="184" textAnchor="middle" fill="#94A3B8" fontSize="9.5" fontFamily="DM Sans, sans-serif">Preprocess</text>
              <text x="156" y="184" textAnchor="middle" fill="#94A3B8" fontSize="9.5" fontFamily="DM Sans, sans-serif">Conv Features</text>
              <text x="264" y="184" textAnchor="middle" fill="#94A3B8" fontSize="9.5" fontFamily="DM Sans, sans-serif">Transfer Learning</text>
              <text x="366" y="184" textAnchor="middle" fill="#94A3B8" fontSize="9.5" fontFamily="DM Sans, sans-serif">Binary Class</text>
            </svg>
          </div>

          {/* Output Outcome Legend */}
          <div className="lg:col-span-3 flex flex-col gap-3">
            <div className="p-3.5 rounded-lg bg-[#020711]/75 border border-[#20D7E5]/35">
              <div className="text-xs font-tabular text-[#62E5D6]">Class 0</div>
              <div className="text-sm font-medium text-white mt-0.5">Non-Referable DR</div>
            </div>
            <div className="p-3.5 rounded-lg bg-[#020711]/75 border border-[#F59E0B]/40">
              <div className="text-xs font-tabular text-[#FCD34D]">Class 1</div>
              <div className="text-sm font-medium text-white mt-0.5">Referable DR</div>
            </div>
          </div>
        </div>

        {/* 4 Interactive Stage Descriptors */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {PIPELINE_STEPS.map((step, idx) => (
            <button
              key={step.num}
              type="button"
              onClick={() => setActiveStage(idx)}
              className={`text-left p-4 rounded-lg border transition-colors cursor-pointer ${
                activeStage === idx
                  ? 'bg-[#061126] border-[#20D7E5]/55'
                  : 'bg-[#061126]/35 border-white/10 hover:border-white/25'
              }`}
            >
              <div className="text-xs font-tabular text-[#62E5D6] mb-1.5">Step {step.num}</div>
              <div className="text-sm font-medium text-white leading-snug">{step.title}</div>
              <div className="text-xs text-slate-400 mt-1.5 leading-relaxed">{step.detail}</div>
            </button>
          ))}
        </div>

        <p className="text-xs text-slate-400 mt-5">
          Broader research direction explores five-grade DR severity classification, distinct from the current binary demonstration workflow.
        </p>
      </div>
    </div>
  );
}

export function Scene09ClassificationOutcomes() {
  return (
    <div className="relative w-full h-full bg-[#020711] overflow-hidden flex flex-col justify-center px-6 sm:px-12 lg:px-16 pb-24 pt-16">
      <div className="relative z-10 w-full max-w-6xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-10">
          <p className="text-xs tracking-[0.22em] uppercase text-[#62E5D6] mb-3 font-tabular">
            Scene 09 · Binary Screening Workflow
          </p>
          <h2 className="font-editorial text-4xl sm:text-5xl md:text-[52px] font-medium text-white leading-[1.06]">
            Two Categories. One Clearer Pathway.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-11 gap-6 items-center">
          {/* CLASS 0: Non-Referable DR */}
          <motion.div
            className="md:col-span-4 flex flex-col items-center p-6 rounded-xl bg-[#061126]/65 border border-[#20D7E5]/30"
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.9, ease: EASE_CINEMA }}
          >
            <div className="w-48 h-48 sm:w-52 sm:h-52 rounded-full overflow-hidden border border-[#20D7E5]/45 bg-[#020711] mb-5">
              <CinematicImage
                src={MEDIA_ASSETS.fundusHealthy}
                alt="Class 0 non-referable retinal fundus image"
                className="w-full h-full object-cover"
                fallbackLabel="Class 0 Retina"
              />
            </div>
            <span className="text-xs font-tabular tracking-[0.2em] text-[#62E5D6] mb-1">CLASS 0</span>
            <h3 className="font-editorial text-3xl text-white">Non-Referable DR</h3>
            <p className="text-xs text-slate-400 text-center mt-2 leading-relaxed">
              Routine monitoring schedule as guided by eye-care professionals.
            </p>
          </motion.div>

          {/* Center Workflow Spine */}
          <div className="md:col-span-3 flex flex-col items-center text-center gap-2 py-2">
            {['Retinal Image', 'AI Image Analysis', 'Classification', 'Further Assessment When Indicated'].map(
              (item, idx) => (
                <div key={item} className="flex flex-col items-center">
                  <div
                    className={`px-3.5 py-2 rounded-lg text-xs font-medium border w-full max-w-[200px] ${
                      idx === 1
                        ? 'bg-[#20D7E5]/15 border-[#20D7E5]/50 text-[#62E5D6]'
                        : 'bg-[#061126]/80 border-white/10 text-slate-200'
                    }`}
                  >
                    {item}
                  </div>
                  {idx < 3 && (
                    <span className="text-[#20D7E5]/70 text-sm my-1" aria-hidden="true">
                      ↓
                    </span>
                  )}
                </div>
              ),
            )}
          </div>

          {/* CLASS 1: Referable DR */}
          <motion.div
            className="md:col-span-4 flex flex-col items-center p-6 rounded-xl bg-[#061126]/65 border border-[#F59E0B]/40"
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.12, duration: 0.9, ease: EASE_CINEMA }}
          >
            <div className="w-48 h-48 sm:w-52 sm:h-52 rounded-full overflow-hidden border border-[#F59E0B]/55 bg-[#020711] mb-5">
              <CinematicImage
                src={MEDIA_ASSETS.fundusDR}
                alt="Class 1 referable diabetic retinopathy retinal fundus image"
                className="w-full h-full object-cover"
                fallbackLabel="Class 1 Retina"
              />
            </div>
            <span className="text-xs font-tabular tracking-[0.2em] text-[#FCD34D] mb-1">CLASS 1</span>
            <h3 className="font-editorial text-3xl text-white">Referable DR</h3>
            <p className="text-xs text-slate-400 text-center mt-2 leading-relaxed">
              Prioritised for further ophthalmic examination and clinical review.
            </p>
          </motion.div>
        </div>

        <p className="text-center text-xs text-slate-400 mt-8 tracking-wide">
          AI-assisted screening support. Not a confirmed clinical diagnosis.
        </p>
      </div>
    </div>
  );
}

export function Scene10LiveApplication() {
  const [selectedSample, setSelectedSample] = useState<'healthy' | 'dr'>('healthy');
  const [workflowStep, setWorkflowStep] = useState<'preview' | 'output'>('output');

  const handleSelectSample = (sample: 'healthy' | 'dr') => {
    setSelectedSample(sample);
    setWorkflowStep('output');
  };

  return (
    <div className="relative w-full h-full bg-[#020711] overflow-hidden flex flex-col justify-center px-6 sm:px-12 lg:px-16 pb-24 pt-16">
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at 65% 45%, rgba(32,215,229,0.09) 0%, transparent 58%)',
        }}
      />

      <div className="relative z-10 w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left copy + real Streamlit link CTA */}
        <div className="lg:col-span-5">
          <p className="text-xs tracking-[0.22em] uppercase text-[#62E5D6] mb-3 font-tabular">
            Scene 10 · Working Prototype
          </p>
          <h2 className="font-editorial text-4xl sm:text-5xl font-medium text-white leading-[1.06] mb-4">
            From Research to Application
          </h2>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed mb-7">
            Explore our interactive Streamlit application demonstrating the retinal image upload, preview,
            and binary classification workflow.
          </p>

          <a
            href={STREAMLIT_APP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2.5 px-6 py-3 rounded-lg bg-[#20D7E5] text-[#020711] font-medium text-sm tracking-wide hover:bg-[#62E5D6] transition-colors whitespace-nowrap"
          >
            <span>Explore OptiSight AI</span>
            <ExternalLink className="w-4 h-4" strokeWidth={2} />
          </a>

          <p className="text-xs text-slate-500 mt-4 leading-relaxed">
            Illustrative interface preview. Visit the live application to interact with the deployed workflow.
          </p>
        </div>

        {/* Right: Sleek Realistic Browser Mockup */}
        <motion.div
          className="lg:col-span-7 rounded-xl overflow-hidden border border-white/15 bg-[#061126] shadow-2xl"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: EASE_CINEMA }}
        >
          {/* Browser chrome bar */}
          <div className="flex items-center gap-3 px-4 py-2.5 bg-[#040B18] border-b border-white/10">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="w-2.5 h-2.5 rounded-full bg-white/15" />
              <span className="w-2.5 h-2.5 rounded-full bg-white/15" />
              <span className="w-2.5 h-2.5 rounded-full bg-white/15" />
            </div>
            <div className="flex-1 px-3 py-1 rounded bg-[#020711] border border-white/10 text-[11px] font-tabular text-slate-400 truncate">
              optisight-ai-c2zk3marhnjfwlyqpbrk82.streamlit.app
            </div>
          </div>

          {/* App body preview */}
          <div className="p-5 sm:p-6">
            <div className="flex items-center justify-between gap-4 pb-4 mb-4 border-b border-white/10">
              <div>
                <h3 className="text-base font-medium text-white">OptiSight AI · Screening Workflow</h3>
                <p className="text-xs text-slate-400">Binary classification demonstration (Class 0 / Class 1)</p>
              </div>
              <div className="flex items-center gap-1 p-0.5 bg-[#020711] border border-white/10 rounded-md">
                <button
                  type="button"
                  onClick={() => handleSelectSample('healthy')}
                  className={`px-2.5 py-1 text-[11px] rounded transition-colors cursor-pointer whitespace-nowrap ${
                    selectedSample === 'healthy'
                      ? 'bg-[#20D7E5]/20 text-[#62E5D6]'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Sample A
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectSample('dr')}
                  className={`px-2.5 py-1 text-[11px] rounded transition-colors cursor-pointer whitespace-nowrap ${
                    selectedSample === 'dr'
                      ? 'bg-[#F59E0B]/20 text-[#FCD34D]'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Sample B
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 items-center">
              {/* Upload & preview area */}
              <div className="flex flex-col items-center p-4 rounded-lg bg-[#020711]/70 border border-dashed border-white/15">
                <div className="w-36 h-36 rounded-full overflow-hidden border border-white/15 mb-3">
                  <CinematicImage
                    src={selectedSample === 'healthy' ? MEDIA_ASSETS.fundusHealthy : MEDIA_ASSETS.fundusDR}
                    alt="Selected sample retinal fundus image preview"
                    className="w-full h-full object-cover"
                    fallbackLabel="Image Preview"
                  />
                </div>
                <div className="flex items-center gap-1.5 text-xs text-slate-300">
                  <Upload className="w-3.5 h-3.5 text-[#62E5D6]" strokeWidth={1.6} />
                  <span>{selectedSample === 'healthy' ? 'retinal_sample_non_ref.jpg' : 'retinal_sample_ref.jpg'}</span>
                </div>
              </div>

              {/* Classification workflow output */}
              <div className="flex flex-col gap-3">
                <div className="text-xs text-slate-400">Workflow Output Preview</div>
                {workflowStep === 'output' && selectedSample === 'healthy' ? (
                  <div className="p-4 rounded-lg bg-[#20D7E5]/10 border border-[#20D7E5]/40">
                    <div className="flex items-center gap-2 text-[#62E5D6] mb-1">
                      <CheckCircle2 className="w-4 h-4" strokeWidth={1.8} />
                      <span className="text-xs font-tabular font-medium">CLASS 0</span>
                    </div>
                    <div className="text-lg font-medium text-white">Non-Referable DR</div>
                    <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                      Demonstrates the standard non-referable pathway output.
                    </p>
                  </div>
                ) : (
                  <div className="p-4 rounded-lg bg-[#F59E0B]/10 border border-[#F59E0B]/40">
                    <div className="flex items-center gap-2 text-[#FCD34D] mb-1">
                      <AlertTriangle className="w-4 h-4" strokeWidth={1.8} />
                      <span className="text-xs font-tabular font-medium">CLASS 1</span>
                    </div>
                    <div className="text-lg font-medium text-white">Referable DR</div>
                    <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                      Demonstrates prioritisation for further ophthalmic assessment.
                    </p>
                  </div>
                )}

                <p className="text-[11px] text-slate-500">
                  Illustrative output category only · No clinical diagnosis or performance metrics reported.
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

const IMPACT_PATHWAY = [
  'Portable Retinal Imaging',
  'AI-Assisted Classification',
  'Identification of Referable Images',
  'Appropriate Ophthalmic Referral',
];

export function Scene11FutureImpact() {
  return (
    <div className="relative w-full h-full bg-[#020711] overflow-hidden flex flex-col justify-end">
      <div className="absolute inset-0 animate-ken-burns">
        <CinematicImage
          src={MEDIA_ASSETS.ayeshaClinic}
          alt="Ayesha sitting peacefully inside a bright, welcoming community healthcare environment"
          className="w-full h-full object-cover object-top"
          fallbackLabel="Community Healthcare Vision"
        />
      </div>

      {/* Measured scrim keeping Ayesha luminous while softening far background signage */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(to top, rgba(2,7,17,0.96) 0%, rgba(2,7,17,0.72) 42%, rgba(2,7,17,0.28) 78%, rgba(2,7,17,0.52) 100%)',
        }}
      />

      <div className="relative z-10 w-full max-w-6xl mx-auto px-6 sm:px-12 pb-28 sm:pb-32">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.0, ease: EASE_CINEMA }}
        >
          <p className="text-xs tracking-[0.22em] uppercase text-[#62E5D6] mb-3 font-tabular">
            Scene 11 · The Vision Ahead
          </p>

          <h2 className="font-editorial text-4xl sm:text-5xl md:text-[54px] font-medium text-white leading-[1.08] max-w-4xl mb-8">
            Accessibility. Earlier Identification. Community-Focused Screening.
          </h2>

          {/* Conceptual future pathway strip */}
          <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-slate-100 mb-5">
            {IMPACT_PATHWAY.map((step, idx) => (
              <div key={step} className="flex items-center gap-3">
                <span className="font-medium text-white">{step}</span>
                {idx < IMPACT_PATHWAY.length - 1 && (
                  <ArrowRight className="w-4 h-4 text-[#20D7E5] shrink-0" strokeWidth={1.7} aria-hidden="true" />
                )}
              </div>
            ))}
          </div>

          <p className="text-xs sm:text-sm text-slate-300/90 max-w-2xl leading-relaxed">
            Long-term vision exploring partnerships with healthcare providers and community organisations —
            while clinical decisions always remain with qualified eye-care professionals.
          </p>
        </motion.div>
      </div>
    </div>
  );
}

export function Scene12Finale({ isActive }: { isActive: boolean }) {
  const [phase, setPhase] = useState<'ayesha' | 'eye' | 'logo'>('ayesha');
  const [blinking, setBlinking] = useState(false);

  useEffect(() => {
    if (!isActive) return;
    setPhase('ayesha');
    setBlinking(false);

    const t1 = window.setTimeout(() => setPhase('eye'), 3600);
    const t2 = window.setTimeout(() => {
      setBlinking(true);
      soundEngine.playBlinkSfx();
      window.setTimeout(() => setBlinking(false), 280);
    }, 6000);
    const t3 = window.setTimeout(() => setPhase('logo'), 7800);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [isActive]);

  return (
    <div className="relative w-full h-full bg-[#020711] overflow-hidden flex items-center justify-center">
      {/* Phase A: Ayesha portrait */}
      <motion.div
        className="absolute inset-0"
        initial={{ opacity: 1 }}
        animate={{ opacity: phase === 'ayesha' ? 0.92 : 0 }}
        transition={{ duration: 1.6, ease: EASE_CINEMA }}
      >
        <CinematicImage
          src={MEDIA_ASSETS.ayeshaCloseup}
          alt="Ayesha looking calmly toward the audience"
          className="w-full h-full object-cover object-top"
          fallbackLabel="Ayesha Finale"
        />
      </motion.div>

      {/* Phase B: Return to the original Opening Eye */}
      <motion.div
        className="absolute inset-0"
        initial={{ opacity: 0 }}
        animate={{ opacity: phase === 'eye' ? 0.9 : phase === 'logo' ? 0.24 : 0 }}
        transition={{ duration: 1.6, ease: EASE_CINEMA }}
      >
        <CinematicImage
          src={MEDIA_ASSETS.openingEye}
          alt="The opening eye returning for the finale"
          className="w-full h-full object-cover object-center"
          fallbackLabel="Opening Eye"
        />
      </motion.div>

      {/* Single closing blink */}
      <motion.div
        className="absolute inset-x-0 top-0 h-1/2 bg-[#020711] origin-top pointer-events-none"
        animate={{ scaleY: blinking ? 1 : 0 }}
        transition={{ duration: 0.14, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute inset-x-0 bottom-0 h-1/2 bg-[#020711] origin-bottom pointer-events-none"
        animate={{ scaleY: blinking ? 1 : 0 }}
        transition={{ duration: 0.14, ease: 'easeInOut' }}
      />

      {/* Phase C: Luminous Three.js Retinal Network */}
      <motion.div
        className="absolute inset-0 pointer-events-none"
        initial={{ opacity: 0 }}
        animate={{ opacity: phase === 'logo' ? 0.92 : 0.12 }}
        transition={{ duration: 1.8, ease: EASE_CINEMA }}
      >
        <RetinalParticleField mode="finale" />
      </motion.div>

      {/* Soft dark scrim */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(2,7,17,0.3) 0%, rgba(2,7,17,0.86) 86%)',
        }}
      />

      {/* Final Headline & Logo Lockup */}
      <motion.div
        className="relative z-10 flex flex-col items-center text-center px-6 sm:px-10 max-w-4xl pb-12"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6, duration: 1.2, ease: EASE_CINEMA }}
      >
        <motion.div
          className="mb-6"
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: phase === 'logo' ? 1 : 0.72, scale: phase === 'logo' ? 1 : 0.9 }}
          transition={{ duration: 1.0, ease: EASE_CINEMA }}
        >
          <OptiSightLogo size={88} />
        </motion.div>

        <h1 className="font-editorial text-4xl sm:text-5xl md:text-6xl font-medium text-white leading-[1.08] mb-5">
          Because everyone deserves the chance to see tomorrow.
        </h1>

        <p className="text-lg sm:text-xl font-medium tracking-[0.14em] text-[#20D7E5] uppercase mb-2">
          OptiSight AI · Beyond Vision
        </p>
        <p className="text-sm sm:text-base text-slate-300 font-light max-w-2xl mb-8">
          Bringing AI-assisted retinal screening closer to communities.
        </p>

        <div className="pt-5 border-t border-white/15 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-slate-300">
          <span className="font-medium text-white">Sadia Mahmood</span>
          <span aria-hidden="true">·</span>
          <span>MPhil Biotechnology</span>
          <span aria-hidden="true">·</span>
          <span>Dow University of Health Sciences</span>
          <span aria-hidden="true">·</span>
          <span>Hult Prize Pitch</span>
        </div>
      </motion.div>
    </div>
  );
}
