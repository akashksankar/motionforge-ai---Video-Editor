import React, { useState } from 'react';
import {
  Play,
  Pause,
  Trash2,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  Music,
  Move,
  Clock,
  Sparkles,
  Sliders,
  Scissors,
} from 'lucide-react';
import { Clip, Timeline as TimelineType, TransitionType } from '../types';

interface TimelineProps {
  timeline: TimelineType;
  imagesMap: Map<string, HTMLImageElement>;
  currentTime: number;
  onSeek: (time: number) => void;
  onUpdateClip: (clipId: string, updates: Partial<Clip>) => void;
  onDeleteClip: (clipId: string) => void;
  onReorderClips: (fromIndex: number, toIndex: number) => void;
  onSelectClip: (clipId: string) => void;
  selectedClipId?: string;
}

export const TimelineComponent: React.FC<TimelineProps> = ({
  timeline,
  imagesMap,
  currentTime,
  onSeek,
  onUpdateClip,
  onDeleteClip,
  onReorderClips,
  onSelectClip,
  selectedClipId,
}) => {
  const [zoomScale, setZoomScale] = useState(1.0); // 1.0 = standard 60px per sec

  const pixelsPerSecond = 70 * zoomScale;
  const totalWidth = Math.max(800, (timeline.duration || 10) * pixelsPerSecond);

  const handleTimelineClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickedTime = Math.max(0, Math.min(timeline.duration, clickX / pixelsPerSecond));
    onSeek(clickedTime);
  };

  const transitionOptions: TransitionType[] = [
    'none',
    'crossfade',
    'zoom',
    'blur',
    'flash',
    'swipe',
    'slide',
    'whip',
    'light_leak',
    'glitch',
    'card_flip',
  ];

  return (
    <div className="h-56 bg-[#0a0a0f] border-t border-[#1a1a24] flex flex-col select-none relative z-20">
      {/* Timeline Controls Header */}
      <div className="h-9 px-4 bg-[#0e0e14] border-b border-[#1c1c28] flex items-center justify-between text-xs text-neutral-400 font-medium">
        <div className="flex items-center gap-4">
          <span className="font-bold text-neutral-200 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-indigo-400" />
            TIMELINE TRACKS
          </span>
          <span className="text-[11px] text-neutral-500">
            Clips: {timeline.clips.length} | Duration: {timeline.duration.toFixed(1)}s
          </span>
        </div>

        {/* Zoom Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setZoomScale(Math.max(0.5, zoomScale - 0.2))}
            className="p-1 hover:text-white transition-colors cursor-pointer"
            title="Zoom Out Timeline"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <span className="text-[10px] font-mono text-neutral-400">{Math.round(zoomScale * 100)}%</span>
          <button
            onClick={() => setZoomScale(Math.min(2.5, zoomScale + 0.2))}
            className="p-1 hover:text-white transition-colors cursor-pointer"
            title="Zoom In Timeline"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Timeline Scroll Container */}
      <div className="flex-1 overflow-x-auto overflow-y-hidden relative bg-[#07070a] custom-scrollbar">
        <div
          onClick={handleTimelineClick}
          style={{ width: `${totalWidth}px` }}
          className="h-full relative py-2 px-4 cursor-pointer"
        >
          {/* Playhead Scrub Line */}
          <div
            style={{ left: `${16 + currentTime * pixelsPerSecond}px` }}
            className="absolute top-0 bottom-0 w-0.5 bg-indigo-500 z-30 pointer-events-none shadow-[0_0_8px_rgba(99,102,241,0.8)]"
          >
            <div className="w-3 h-3 bg-indigo-500 rounded-full -ml-1.25 -top-1.5 relative border-2 border-white shadow" />
          </div>

          {/* Time Ruler Markers */}
          <div className="h-5 border-b border-[#181824] flex items-center relative mb-2 pointer-events-none">
            {Array.from({ length: Math.ceil((timeline.duration || 10) + 2) }).map((_, sec) => (
              <div
                key={sec}
                style={{ left: `${16 + sec * pixelsPerSecond}px` }}
                className="absolute flex flex-col items-start"
              >
                <div className="h-2 w-px bg-[#2a2a3a]" />
                <span className="text-[9px] font-mono text-neutral-500 mt-0.5">{sec}s</span>
              </div>
            ))}
          </div>

          {/* Track 1: Photo Clips Track */}
          <div className="h-20 flex items-center relative gap-1">
            {timeline.clips.map((clip, idx) => {
              const clipWidth = clip.duration * pixelsPerSecond;
              const isSelected = clip.id === selectedClipId;
              const img = imagesMap.get(clip.photoId) || imagesMap.get(clip.photoUrl);

              return (
                <div
                  key={clip.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectClip(clip.id);
                    onSeek(clip.start);
                  }}
                  style={{ width: `${clipWidth}px` }}
                  className={`h-full rounded-lg overflow-hidden relative group border transition-all flex flex-col justify-between p-1.5 cursor-pointer select-none ${
                    isSelected
                      ? 'border-indigo-500 bg-indigo-950/40 shadow-lg shadow-indigo-600/20 ring-2 ring-indigo-500/50'
                      : 'border-[#222232] bg-[#101018] hover:border-indigo-500/40'
                  }`}
                >
                  {/* Clip Thumbnail Background */}
                  {img && img.complete ? (
                    <img
                      src={img.src}
                      alt={clip.photoName}
                      className="absolute inset-0 w-full h-full object-cover opacity-35 group-hover:opacity-50 transition-opacity pointer-events-none"
                    />
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-r from-indigo-950/20 to-violet-950/20 opacity-30" />
                  )}

                  {/* Top Bar: Name & Actions */}
                  <div className="relative z-10 flex items-center justify-between text-[10px]">
                    <span className="font-semibold text-white truncate max-w-[80px] drop-shadow">
                      #{idx + 1} {clip.photoName}
                    </span>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      {idx > 0 && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onReorderClips(idx, idx - 1);
                          }}
                          className="p-0.5 rounded bg-black/60 text-neutral-300 hover:text-white"
                          title="Move Left"
                        >
                          <ChevronLeft className="w-3 h-3" />
                        </button>
                      )}
                      {idx < timeline.clips.length - 1 && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onReorderClips(idx, idx + 1);
                          }}
                          className="p-0.5 rounded bg-black/60 text-neutral-300 hover:text-white"
                          title="Move Right"
                        >
                          <ChevronRight className="w-3 h-3" />
                        </button>
                      )}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteClip(clip.id);
                        }}
                        className="p-0.5 rounded bg-red-600/80 text-white hover:bg-red-500"
                        title="Delete Clip"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  {/* Middle Badge: Motion Type */}
                  <div className="relative z-10 my-auto flex items-center gap-1">
                    <span className="px-1.5 py-0.5 rounded bg-black/70 backdrop-blur text-[9px] font-bold text-indigo-300 border border-indigo-500/30 uppercase tracking-wider">
                      {clip.motion.type.replace('_', ' ')}
                    </span>
                  </div>

                  {/* Bottom Bar: Duration handle & Transition selector */}
                  <div className="relative z-10 flex items-center justify-between text-[9px] text-neutral-300">
                    <span className="font-mono bg-black/60 px-1 rounded text-neutral-400">
                      {clip.duration.toFixed(1)}s
                    </span>

                    {/* Transition Selector Dropdown */}
                    <select
                      value={clip.transition.type}
                      onChange={(e) => {
                        e.stopPropagation();
                        onUpdateClip(clip.id, {
                          transition: {
                            ...clip.transition,
                            type: e.target.value as TransitionType,
                          },
                        });
                      }}
                      onClick={(e) => e.stopPropagation()}
                      className="bg-black/80 text-neutral-200 text-[9px] px-1 py-0.5 rounded border border-[#333345] outline-none cursor-pointer hover:border-indigo-400"
                      title="Transition to next clip"
                    >
                      {transitionOptions.map((t) => (
                        <option key={t} value={t}>
                          ⚡ {t}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Track 2: Audio Track with Beat Markers */}
          <div className="h-10 mt-2 bg-[#0c0c14] border border-[#1d1d2b] rounded-lg relative flex items-center px-3 overflow-hidden">
            <div className="flex items-center gap-2 text-xs font-medium text-neutral-400 z-10">
              <Music className="w-3.5 h-3.5 text-indigo-400" />
              <span className="text-neutral-200 font-semibold text-[11px]">
                {timeline.audioUrl ? 'Soundtrack Beats' : 'No Soundtrack (Beat Sync Off)'}
              </span>
            </div>

            {/* Beat Pulse Dots overlay */}
            <div className="absolute inset-0 pointer-events-none flex items-center">
              {Array.from({ length: Math.ceil(timeline.duration * 2) }).map((_, bIdx) => {
                const beatTime = bIdx * 0.5; // Every 0.5s beat approximation line
                return (
                  <div
                    key={bIdx}
                    style={{ left: `${16 + beatTime * pixelsPerSecond}px` }}
                    className="absolute h-full w-px bg-indigo-500/20 flex flex-col justify-center items-center"
                  >
                    <div className="w-1.5 h-1.5 rounded-full bg-indigo-400/80" />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
