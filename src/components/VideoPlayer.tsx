import React, { useEffect, useRef, useState } from 'react';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize2,
  Eye,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { Timeline } from '../types';
import { renderFrame } from '../utils/motionEngine';

interface VideoPlayerProps {
  timeline: Timeline;
  imagesMap: Map<string, HTMLImageElement>;
  audioElement?: HTMLAudioElement | null;
  currentTime: number;
  onSeek: (time: number) => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  showFaceOverlay: boolean;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({
  timeline,
  imagesMap,
  audioElement,
  currentTime,
  onSeek,
  isPlaying,
  onTogglePlay,
  showFaceOverlay,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1.0);
  const [showRawBeforeAfter, setShowRawBeforeAfter] = useState(false);

  // Sync Audio playback state with video player
  useEffect(() => {
    if (!audioElement) return;

    audioElement.volume = isMuted ? 0 : timeline.volume || 1.0;
    audioElement.playbackRate = playbackSpeed;

    if (isPlaying) {
      if (Math.abs(audioElement.currentTime - currentTime) > 0.3) {
        audioElement.currentTime = currentTime;
      }
      audioElement.play().catch(() => {});
    } else {
      audioElement.pause();
      audioElement.currentTime = currentTime;
    }
  }, [isPlaying, currentTime, isMuted, playbackSpeed, audioElement, timeline.volume]);

  // Render Frame loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    // Set canvas dimensions
    canvas.width = timeline.width || 1080;
    canvas.height = timeline.height || 1350;

    if (showRawBeforeAfter) {
      // Draw static photo without motion for before/after comparison
      const activeClip = timeline.clips.find(
        (c) => currentTime >= c.start && currentTime < c.start + c.duration
      ) || timeline.clips[0];

      if (activeClip) {
        const img = imagesMap.get(activeClip.photoId) || imagesMap.get(activeClip.photoUrl);
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        if (img && img.complete) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          ctx.fillStyle = 'rgba(0,0,0,0.6)';
          ctx.fillRect(10, 10, 120, 30);
          ctx.fillStyle = '#ffffff';
          ctx.font = '12px sans-serif';
          ctx.fillText('RAW PHOTO', 20, 30);
        }
      }
    } else {
      // Normal Motion Engine rendering
      renderFrame(
        ctx,
        currentTime,
        timeline.clips,
        imagesMap,
        canvas.width,
        canvas.height,
        showFaceOverlay
      );
    }
  }, [currentTime, timeline, imagesMap, showFaceOverlay, showRawBeforeAfter]);

  const handleFullscreen = () => {
    if (containerRef.current) {
      if (document.fullscreenElement) {
        document.exitFullscreen();
      } else {
        containerRef.current.requestFullscreen();
      }
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    const ms = Math.floor((seconds % 1) * 100);
    return `${mins.toString().padStart(2, '0')}:${secs
      .toString()
      .padStart(2, '0')}.${ms.toString().padStart(2, '0')}`;
  };

  return (
    <div
      ref={containerRef}
      className="flex-1 bg-[#050507] flex flex-col items-center justify-center relative p-4 overflow-hidden select-none"
    >
      {/* Canvas Viewport Container */}
      <div className="relative flex items-center justify-center max-h-[calc(100vh-280px)] w-full max-w-2xl aspect-[9/16] rounded-xl overflow-hidden shadow-2xl border border-[#1f1f2a] bg-[#000000]">
        <canvas
          ref={canvasRef}
          onClick={onTogglePlay}
          className="w-full h-full object-contain cursor-pointer"
        />

        {/* Overlay Play Indicator */}
        {!isPlaying && (
          <button
            onClick={onTogglePlay}
            className="absolute w-16 h-16 rounded-full bg-indigo-600/90 text-white flex items-center justify-center shadow-2xl border border-indigo-400/40 hover:scale-110 transition-transform cursor-pointer"
          >
            <Play className="w-7 h-7 ml-1 fill-white" />
          </button>
        )}

        {/* Resolution Badge */}
        <div className="absolute top-3 left-3 px-2 py-0.5 rounded bg-[#0a0a0f]/80 backdrop-blur text-[10px] font-mono text-neutral-300 border border-[#252535]">
          {timeline.width} × {timeline.height} @ {timeline.fps} FPS
        </div>

        {/* Style Badge */}
        <div className="absolute top-3 right-3 px-2 py-0.5 rounded bg-indigo-600/80 backdrop-blur text-[10px] font-bold text-white uppercase tracking-wider shadow">
          {timeline.style} Mode
        </div>

        {/* Hold for Raw Comparison Button */}
        <button
          onMouseDown={() => setShowRawBeforeAfter(true)}
          onMouseUp={() => setShowRawBeforeAfter(false)}
          onTouchStart={() => setShowRawBeforeAfter(true)}
          onTouchEnd={() => setShowRawBeforeAfter(false)}
          className="absolute bottom-3 left-3 px-2.5 py-1 rounded bg-[#12121c]/90 backdrop-blur text-[11px] font-medium text-neutral-300 border border-[#272738] hover:text-white flex items-center gap-1.5 cursor-pointer active:bg-indigo-600 active:text-white"
          title="Hold to view raw photo without motion"
        >
          <Eye className="w-3.5 h-3.5" />
          Hold for Original Photo
        </button>
      </div>

      {/* Control Bar */}
      <div className="w-full max-w-2xl mt-3 bg-[#0d0d12] border border-[#1c1c28] rounded-xl px-4 py-2.5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={onTogglePlay}
            className="p-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white transition-colors cursor-pointer"
            title={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? <Pause className="w-4 h-4 fill-white" /> : <Play className="w-4 h-4 fill-white ml-0.5" />}
          </button>

          <button
            onClick={() => onSeek(0)}
            className="p-1.5 text-neutral-400 hover:text-white transition-colors cursor-pointer"
            title="Reset to Start"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <span className="font-mono text-xs text-neutral-300 tracking-wider">
            <span className="text-white font-bold">{formatTime(currentTime)}</span>
            <span className="text-neutral-500"> / </span>
            <span className="text-neutral-400">{formatTime(timeline.duration || 0)}</span>
          </span>
        </div>

        {/* Speed & Volume & Fullscreen */}
        <div className="flex items-center gap-3">
          <select
            value={playbackSpeed}
            onChange={(e) => setPlaybackSpeed(parseFloat(e.target.value))}
            className="bg-[#14141d] text-neutral-300 text-xs px-2 py-1 rounded border border-[#252535] outline-none cursor-pointer"
          >
            <option value={0.5}>0.5x Speed</option>
            <option value={1.0}>1.0x Normal</option>
            <option value={1.5}>1.5x Speed</option>
            <option value={2.0}>2.0x Fast</option>
          </select>

          <button
            onClick={() => setIsMuted(!isMuted)}
            className="p-1.5 text-neutral-400 hover:text-white transition-colors cursor-pointer"
            title={isMuted ? 'Unmute' : 'Mute'}
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <button
            onClick={handleFullscreen}
            className="p-1.5 text-neutral-400 hover:text-white transition-colors cursor-pointer"
            title="Fullscreen"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
