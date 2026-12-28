import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import { SCENES } from '../../data/scenes';
import { CinematicImage } from '../common/CinematicImage';

interface SceneNavigatorModalProps {
  currentIndex: number;
  onSelect: (index: number) => void;
  onClose: () => void;
}

export function SceneNavigatorModal({ currentIndex, onSelect, onClose }: SceneNavigatorModalProps) {
  return (
    <motion.div
      className="fixed inset-0 z-50 bg-[#020711]/95 flex flex-col overflow-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      role="dialog"
      aria-modal="true"
      aria-label="Scene navigation overview"
    >
      <div className="flex items-center justify-between px-6 sm:px-10 h-16 border-b border-white/10 shrink-0">
        <div>
          <h2 className="font-editorial text-2xl text-white">Storyboard Overview</h2>
          <p className="text-xs text-slate-400 font-tabular">12 Scenes · 04:00 Total Runtime</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close scene overview"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-white/15 text-xs text-slate-200 hover:bg-white/10 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
          <span>Close</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto subtle-scroll p-6 sm:p-10">
        <div className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {SCENES.map((scene, idx) => {
            const active = idx === currentIndex;
            return (
              <button
                key={scene.id}
                type="button"
                onClick={() => {
                  onSelect(idx);
                  onClose();
                }}
                className={`group text-left rounded-lg overflow-hidden border transition-colors cursor-pointer flex flex-col ${
                  active
                    ? 'border-[#20D7E5] bg-[#061126]'
                    : 'border-white/10 bg-[#061126]/55 hover:border-white/30'
                }`}
              >
                <div className="relative aspect-video w-full overflow-hidden bg-[#020711]">
                  <CinematicImage
                    src={scene.thumbnail}
                    alt={scene.title}
                    className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                    fallbackLabel={scene.code}
                  />
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background: 'linear-gradient(to top, rgba(2,7,17,0.82) 0%, transparent 55%)',
                    }}
                  />
                  <span className="absolute bottom-2 left-3 text-[11px] font-tabular text-[#62E5D6]">
                    {scene.code} · {scene.timeRangeLabel}
                  </span>
                </div>

                <div className="p-3.5 flex-1 flex flex-col">
                  <div className="text-sm font-medium text-white group-hover:text-[#62E5D6] transition-colors">
                    {scene.title}
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                    {scene.voiceover}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
