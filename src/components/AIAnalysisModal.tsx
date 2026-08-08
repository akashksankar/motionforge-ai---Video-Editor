import React from 'react';
import { X, Sparkles, CheckCircle2, Eye, ShieldCheck, Cpu } from 'lucide-react';
import { PhotoAsset } from '../types';

interface AIAnalysisModalProps {
  photos: PhotoAsset[];
  isOpen: boolean;
  onClose: () => void;
}

export const AIAnalysisModal: React.FC<AIAnalysisModalProps> = ({
  photos,
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-[#0e0e14] border border-[#232332] rounded-2xl w-full max-w-3xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 bg-[#12121a] border-b border-[#20202e] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Cpu className="w-5 h-5 text-indigo-400" />
            <h3 className="text-base font-bold text-white">AI Computer Vision Inspection</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-neutral-400 hover:text-white hover:bg-[#1a1a26] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto flex flex-col gap-4 custom-scrollbar">
          <p className="text-xs text-neutral-400 leading-relaxed">
            MotionForge AI automatically analyzes composition, facial bounding boxes, orientation, and image clarity to select safe-area motion curves that prevent cropping important subjects.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {photos.map((p, idx) => (
              <div
                key={p.id}
                className="bg-[#12121b] border border-[#222232] rounded-xl p-3 flex gap-3 items-center"
              >
                {/* Photo with Face Bounding Overlay */}
                <div className="relative w-24 h-28 rounded-lg overflow-hidden bg-black shrink-0 border border-[#282838]">
                  <img src={p.url} alt={p.name} className="w-full h-full object-cover" />

                  {/* Bounding box illustration */}
                  {p.faces.map((f, fIdx) => (
                    <div
                      key={fIdx}
                      style={{
                        left: `${f.x * 100}%`,
                        top: `${f.y * 100}%`,
                        width: `${f.width * 100}%`,
                        height: `${f.height * 100}%`,
                      }}
                      className="absolute border-2 border-emerald-400 bg-emerald-400/20 shadow-md"
                    >
                      <span className="absolute -top-3 left-0 bg-emerald-500 text-black text-[8px] font-extrabold px-1 rounded">
                        FACE
                      </span>
                    </div>
                  ))}
                </div>

                {/* Details */}
                <div className="flex-1 text-xs space-y-1">
                  <div className="font-bold text-white truncate">
                    #{idx + 1} {p.name}
                  </div>
                  <div className="text-neutral-400 text-[11px]">
                    Orientation: <span className="font-mono text-indigo-300 uppercase">{p.orientation}</span>
                  </div>
                  <div className="text-neutral-400 text-[11px]">
                    Faces Detected: <span className="font-mono text-emerald-400 font-bold">{p.faceCount}</span>
                  </div>
                  <div className="text-neutral-400 text-[11px]">
                    Subject Position: <span className="font-mono text-neutral-200 capitalize">{p.subjectPosition}</span>
                  </div>
                  <div className="text-neutral-400 text-[11px]">
                    Clarity Score: <span className="font-mono text-amber-300 font-bold">{p.qualityScore}/100</span>
                  </div>
                  <div className="pt-1 flex flex-wrap gap-1">
                    {p.tags.map((t) => (
                      <span
                        key={t}
                        className="px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 text-[9px] font-semibold"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-[#12121a] border-t border-[#20202e] flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
