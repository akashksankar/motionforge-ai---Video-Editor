import React from 'react';
import {
  Film,
  Sparkles,
  Download,
  Eye,
  FolderOpen,
  LayoutGrid,
  RefreshCw,
  Zap,
} from 'lucide-react';
import { AspectRatio } from '../types';

interface HeaderProps {
  projectName: string;
  onRenameProject: (name: string) => void;
  aspectRatio: AspectRatio;
  onChangeAspectRatio: (ratio: AspectRatio) => void;
  showFaceOverlay: boolean;
  onToggleFaceOverlay: () => void;
  onRegenerateEdit: () => void;
  onOpenProjects: () => void;
  onOpenExport: () => void;
  onReturnToLanding: () => void;
  isGenerating?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  projectName,
  onRenameProject,
  aspectRatio,
  onChangeAspectRatio,
  showFaceOverlay,
  onToggleFaceOverlay,
  onRegenerateEdit,
  onOpenProjects,
  onOpenExport,
  onReturnToLanding,
  isGenerating = false,
}) => {
  return (
    <header className="h-14 bg-[#0a0a0d] border-b border-[#1f1f28] px-4 flex items-center justify-between select-none z-30">
      {/* Brand & Project Title */}
      <div className="flex items-center gap-4">
        <button
          onClick={onReturnToLanding}
          className="flex items-center gap-2 group cursor-pointer text-left"
          title="Back to Landing Page"
        >
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center shadow-lg shadow-indigo-500/20 group-hover:scale-105 transition-transform">
            <Film className="w-4 h-4 text-white" />
          </div>
          <div>
            <span className="font-bold tracking-tight text-white text-base flex items-center gap-1">
              MotionForge <span className="text-indigo-400 text-xs font-semibold px-1.5 py-0.5 bg-indigo-500/10 rounded border border-indigo-500/20">AI</span>
            </span>
          </div>
        </button>

        <div className="h-4 w-px bg-[#2a2a35]" />

        <div className="flex items-center gap-2">
          <input
            type="text"
            value={projectName}
            onChange={(e) => onRenameProject(e.target.value)}
            className="bg-transparent hover:bg-[#14141a] focus:bg-[#14141a] px-2 py-1 rounded text-sm text-neutral-200 font-medium border border-transparent focus:border-[#323242] outline-none transition-colors w-44"
            placeholder="Project Name..."
          />
        </div>
      </div>

      {/* Middle Controls: Aspect Ratio & Face Overlay Toggle */}
      <div className="flex items-center gap-2 bg-[#121217] p-1 rounded-lg border border-[#1f1f29]">
        <span className="text-xs text-neutral-400 px-2 flex items-center gap-1 font-mono">
          <LayoutGrid className="w-3.5 h-3.5" />
          Ratio:
        </span>
        {(
          [
            { ratio: '9:16', label: 'Reel (9:16)' },
            { ratio: '4:5', label: 'Portrait (4:5)' },
            { ratio: '1:1', label: 'Square (1:1)' },
            { ratio: '16:9', label: 'Landscape (16:9)' },
          ] as { ratio: AspectRatio; label: string }[]
        ).map((item) => (
          <button
            key={item.ratio}
            onClick={() => onChangeAspectRatio(item.ratio)}
            className={`px-2.5 py-1 text-xs font-medium rounded-md transition-all cursor-pointer ${
              aspectRatio === item.ratio
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-neutral-400 hover:text-white hover:bg-[#1c1c24]'
            }`}
          >
            {item.label}
          </button>
        ))}

        <div className="h-3.5 w-px bg-[#262632] mx-1" />

        <button
          onClick={onToggleFaceOverlay}
          className={`px-2.5 py-1 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
            showFaceOverlay
              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
              : 'text-neutral-400 hover:text-white hover:bg-[#1c1c24]'
          }`}
          title="Toggle face detection safe-area box indicators"
        >
          <Eye className="w-3.5 h-3.5" />
          Face Lock
        </button>
      </div>

      {/* Right Actions: Re-Generate, Projects, Export */}
      <div className="flex items-center gap-2.5">
        <button
          onClick={onRegenerateEdit}
          disabled={isGenerating}
          className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#181820] hover:bg-[#22222e] text-neutral-200 border border-[#2b2b3a] flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer disabled:opacity-50"
          title="AI will regenerate new variation of timeline cut"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-indigo-400 ${isGenerating ? 'animate-spin' : ''}`} />
          Regenerate Edit
        </button>

        <button
          onClick={onOpenProjects}
          className="p-1.5 rounded-lg text-xs font-medium bg-[#14141c] hover:bg-[#1d1d28] text-neutral-300 border border-[#232330] flex items-center gap-1.5 transition-colors cursor-pointer"
          title="Open saved projects or load sample presets"
        >
          <FolderOpen className="w-4 h-4 text-neutral-400" />
          <span className="hidden sm:inline">Projects</span>
        </button>

        <button
          onClick={onOpenExport}
          className="px-4 py-1.5 rounded-lg text-xs font-bold bg-gradient-to-r from-indigo-500 via-indigo-600 to-violet-600 hover:from-indigo-400 hover:to-violet-500 text-white shadow-lg shadow-indigo-600/25 flex items-center gap-2 transition-all active:scale-95 cursor-pointer"
        >
          <Zap className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
          <span>Export Video</span>
          <Download className="w-3.5 h-3.5 ml-0.5" />
        </button>
      </div>
    </header>
  );
};
