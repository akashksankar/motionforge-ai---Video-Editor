import React from 'react';
import { X, FolderOpen, Plus, Copy, Trash2, Download, Upload, Sparkles, Play } from 'lucide-react';
import { Project } from '../types';
import { SAMPLE_PHOTO_PACKS, SAMPLE_AUDIO_TRACKS } from '../data/sampleAssets';

interface ProjectManagerModalProps {
  projects: Project[];
  activeProjectId?: string;
  isOpen: boolean;
  onClose: () => void;
  onSelectProject: (projectId: string) => void;
  onCreateNewProject: () => void;
  onDeleteProject: (projectId: string) => void;
  onLoadSamplePreset: (packIdx: number) => void;
}

export const ProjectManagerModal: React.FC<ProjectManagerModalProps> = ({
  projects,
  activeProjectId,
  isOpen,
  onClose,
  onSelectProject,
  onCreateNewProject,
  onDeleteProject,
  onLoadSamplePreset,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-[#0e0e14] border border-[#232332] rounded-2xl w-full max-w-2xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden select-none">
        {/* Header */}
        <div className="px-6 py-4 bg-[#12121a] border-b border-[#20202e] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FolderOpen className="w-5 h-5 text-indigo-400" />
            <h3 className="text-base font-bold text-white">Project Library</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-neutral-400 hover:text-white hover:bg-[#1a1a26] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex flex-col gap-6 custom-scrollbar">
          {/* Action Bar */}
          <div className="flex items-center justify-between">
            <button
              onClick={() => {
                onCreateNewProject();
                onClose();
              }}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md shadow-indigo-600/30 flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              New Empty Project
            </button>
          </div>

          {/* Sample Preset Projects */}
          <div>
            <span className="text-xs font-bold text-neutral-300 uppercase tracking-wider block mb-2">
              Load Demo Presets
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {SAMPLE_PHOTO_PACKS.map((pack, idx) => (
                <button
                  key={pack.name}
                  onClick={() => {
                    onLoadSamplePreset(idx);
                    onClose();
                  }}
                  className="p-3 rounded-xl bg-[#12121b] border border-[#222232] hover:border-indigo-500/50 hover:bg-[#181826] text-left transition-colors cursor-pointer flex flex-col justify-between"
                >
                  <div>
                    <span className="text-[10px] font-bold text-indigo-400 uppercase">Preset #{idx + 1}</span>
                    <h4 className="text-xs font-bold text-white mt-0.5">{pack.name}</h4>
                    <p className="text-[10px] text-neutral-400 mt-1 line-clamp-2">{pack.description}</p>
                  </div>
                  <div className="mt-3 text-[10px] font-semibold text-indigo-300 flex items-center gap-1">
                    <Play className="w-3 h-3 fill-indigo-300" />
                    Load Project
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Your Saved Projects */}
          <div>
            <span className="text-xs font-bold text-neutral-300 uppercase tracking-wider block mb-2">
              Saved Projects ({projects.length})
            </span>

            {projects.length === 0 ? (
              <div className="p-6 text-center text-xs text-neutral-500 bg-[#0c0c12] border border-[#1e1e2c] rounded-xl">
                No saved projects yet.
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {projects.map((proj) => {
                  const isActive = proj.id === activeProjectId;
                  return (
                    <div
                      key={proj.id}
                      className={`p-3 rounded-xl border flex items-center justify-between transition-colors ${
                        isActive
                          ? 'bg-indigo-950/30 border-indigo-500/60'
                          : 'bg-[#12121b] border-[#222232] hover:border-[#333348]'
                      }`}
                    >
                      <div>
                        <h4 className="text-xs font-bold text-white">{proj.name}</h4>
                        <div className="text-[10px] text-neutral-400 mt-0.5">
                          Photos: {proj.photos.length} | Clips: {proj.timeline.clips.length} | Updated:{' '}
                          {new Date(proj.updatedAt).toLocaleDateString()}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            onSelectProject(proj.id);
                            onClose();
                          }}
                          className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-colors cursor-pointer"
                        >
                          Open
                        </button>

                        <button
                          onClick={() => onDeleteProject(proj.id)}
                          className="p-1.5 rounded-lg bg-[#181822] text-neutral-400 hover:text-red-400 hover:bg-red-950/40 transition-colors cursor-pointer"
                          title="Delete Project"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
