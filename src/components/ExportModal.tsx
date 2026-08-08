import React, { useState } from 'react';
import { X, Download, Zap, Film, CheckCircle2, RefreshCw, AlertCircle, Play } from 'lucide-react';
import { Timeline } from '../types';
import { exportVideo, ExportProgress } from '../utils/videoExporter';

interface ExportModalProps {
  timeline: Timeline;
  imagesMap: Map<string, HTMLImageElement>;
  audioElement?: HTMLAudioElement | null;
  isOpen: boolean;
  onClose: () => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  timeline,
  imagesMap,
  audioElement,
  isOpen,
  onClose,
}) => {
  const [exportState, setExportState] = useState<ExportProgress>({
    status: 'initializing',
    progress: 0,
  });
  const [isExporting, setIsExporting] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleStartExport = async () => {
    setIsExporting(true);
    setDownloadUrl(null);
    setExportState({ status: 'initializing', progress: 5 });

    try {
      const url = await exportVideo(timeline, imagesMap, audioElement, (p) => {
        setExportState(p);
      });
      setDownloadUrl(url);
    } catch (err) {
      console.error('Export error:', err);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 select-none">
      <div className="bg-[#0e0e14] border border-[#232332] rounded-2xl w-full max-w-lg flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 bg-[#12121a] border-b border-[#20202e] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-amber-400 fill-amber-400" />
            <h3 className="text-base font-bold text-white">Export Video</h3>
          </div>
          <button
            onClick={onClose}
            disabled={isExporting}
            className="p-1 rounded-lg text-neutral-400 hover:text-white hover:bg-[#1a1a26] transition-colors cursor-pointer disabled:opacity-40"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 flex flex-col gap-5">
          {/* Export Settings Summary */}
          <div className="bg-[#12121a] border border-[#222232] rounded-xl p-4 space-y-2 text-xs">
            <div className="flex justify-between text-neutral-300">
              <span className="text-neutral-400">Resolution Output:</span>
              <span className="font-bold font-mono text-white">
                {timeline.width} × {timeline.height} ({timeline.aspectRatio})
              </span>
            </div>
            <div className="flex justify-between text-neutral-300">
              <span className="text-neutral-400">Target Frame Rate:</span>
              <span className="font-bold font-mono text-white">{timeline.fps} FPS Smooth</span>
            </div>
            <div className="flex justify-between text-neutral-300">
              <span className="text-neutral-400">Total Duration:</span>
              <span className="font-bold font-mono text-white">{timeline.duration.toFixed(1)} seconds</span>
            </div>
            <div className="flex justify-between text-neutral-300">
              <span className="text-neutral-400">Audio Sync:</span>
              <span className="font-bold font-mono text-indigo-400">
                {timeline.audioUrl ? 'Included MP3 Track' : 'No Audio'}
              </span>
            </div>
          </div>

          {/* Export Progress Bar */}
          {isExporting && (
            <div className="bg-[#12121a] border border-indigo-500/30 rounded-xl p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-indigo-300 flex items-center gap-2">
                  <RefreshCw className="w-4 h-4 animate-spin text-indigo-400" />
                  Rendering Video Frames...
                </span>
                <span className="font-mono text-white">{exportState.progress}%</span>
              </div>

              <div className="w-full bg-[#1e1e2d] h-2.5 rounded-full overflow-hidden">
                <div
                  style={{ width: `${exportState.progress}%` }}
                  className="bg-gradient-to-r from-indigo-500 via-indigo-400 to-violet-500 h-full transition-all duration-300"
                />
              </div>

              {exportState.timeRemaining && (
                <div className="text-[11px] text-neutral-400 text-right font-mono">
                  Estimated time remaining: {exportState.timeRemaining}
                </div>
              )}
            </div>
          )}

          {/* Completed Video Download Preview */}
          {downloadUrl && (
            <div className="bg-emerald-950/20 border border-emerald-500/40 rounded-xl p-4 flex flex-col items-center text-center gap-3">
              <div className="w-10 h-10 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">Video Generation Complete!</h4>
                <p className="text-xs text-neutral-400 mt-0.5">Your MP4 video is rendered and ready for download.</p>
              </div>

              <video
                src={downloadUrl}
                controls
                autoPlay
                className="w-full max-h-48 rounded-lg border border-[#252535] bg-black"
              />

              <a
                href={downloadUrl}
                download={`MotionForge_${timeline.style}_${Date.now()}.mp4`}
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <Download className="w-4 h-4" />
                Download MP4 Video File
              </a>
            </div>
          )}

          {/* Start Export Button */}
          {!downloadUrl && !isExporting && (
            <button
              onClick={handleStartExport}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold text-sm shadow-xl shadow-indigo-600/30 flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Zap className="w-4 h-4 fill-white" />
              Render & Export MP4
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
