import confetti from 'canvas-confetti';
import { Clip, Timeline } from '../types';
import { renderFrame } from './motionEngine';

export interface ExportProgress {
  status: 'initializing' | 'rendering' | 'encoding' | 'completed' | 'error';
  progress: number; // 0 - 100
  timeRemaining?: string;
  blobUrl?: string;
  error?: string;
}

/**
 * Renders the timeline into a real MP4 / WebM video file using Canvas stream + MediaRecorder
 */
export async function exportVideo(
  timeline: Timeline,
  imagesMap: Map<string, HTMLImageElement>,
  audioElement?: HTMLAudioElement | null,
  onProgress?: (p: ExportProgress) => void
): Promise<string> {
  return new Promise(async (resolve, reject) => {
    try {
      onProgress?.({ status: 'initializing', progress: 5 });

      const exportWidth = timeline.width || 1080;
      const exportHeight = timeline.height || 1350;
      const fps = timeline.fps || 60;
      const totalDuration = timeline.duration || 10;

      // Create offscreen canvas for rendering
      const canvas = document.createElement('canvas');
      canvas.width = exportWidth;
      canvas.height = exportHeight;
      const ctx = canvas.getContext('2d', { alpha: false });

      if (!ctx) {
        throw new Error('Canvas 2D context not available');
      }

      // Setup audio destination stream if audio is present
      const audioCtx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      const dest = audioCtx.createMediaStreamDestination();

      let audioSource: MediaElementAudioSourceNode | null = null;
      if (audioElement && audioElement.src) {
        try {
          audioElement.currentTime = 0;
          audioSource = audioCtx.createMediaElementSource(audioElement);
          audioSource.connect(dest);
          audioSource.connect(audioCtx.destination);
        } catch {
          // If already connected or CORS restriction, ignore audio node connection error
        }
      }

      // Capture canvas stream
      const canvasStream = canvas.captureStream(fps);

      // Combine video + audio track
      const combinedTracks = [...canvasStream.getVideoTracks()];
      if (dest.stream.getAudioTracks().length > 0) {
        combinedTracks.push(...dest.stream.getAudioTracks());
      }
      const combinedStream = new MediaStream(combinedTracks);

      // Choose supported MIME type
      const mimeTypes = [
        'video/mp4;codecs=h264,aac',
        'video/mp4',
        'video/webm;codecs=vp9,opus',
        'video/webm;codecs=vp8,opus',
        'video/webm',
      ];

      let selectedMime = '';
      for (const m of mimeTypes) {
        if (MediaRecorder.isTypeSupported(m)) {
          selectedMime = m;
          break;
        }
      }

      const recorderOptions: MediaRecorderOptions = {
        videoBitsPerSecond: 12_000_000, // 12 Mbps for crisp 1080p
      };
      if (selectedMime) recorderOptions.mimeType = selectedMime;

      const mediaRecorder = new MediaRecorder(combinedStream, recorderOptions);
      const chunks: Blob[] = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      mediaRecorder.onstop = () => {
        onProgress?.({ status: 'encoding', progress: 95 });
        const finalBlob = new Blob(chunks, { type: selectedMime || 'video/mp4' });
        const url = URL.createObjectURL(finalBlob);

        onProgress?.({ status: 'completed', progress: 100, blobUrl: url });

        // Trigger celebratory confetti
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
        });

        if (audioElement) {
          audioElement.pause();
        }

        resolve(url);
      };

      // Start recording
      mediaRecorder.start(100);
      if (audioElement && audioElement.src) {
        audioElement.currentTime = 0;
        audioElement.play().catch(() => {});
      }

      // Render timeline frame by frame
      const frameDuration = 1 / fps;
      let currentTime = 0;
      const startTime = Date.now();

      const renderStep = () => {
        if (currentTime > totalDuration) {
          mediaRecorder.stop();
          return;
        }

        renderFrame(ctx, currentTime, timeline.clips, imagesMap, exportWidth, exportHeight);

        currentTime += frameDuration;
        const progressPct = Math.min(92, Math.round((currentTime / totalDuration) * 90));

        const elapsedSec = (Date.now() - startTime) / 1000;
        const totalEstSec = (elapsedSec / Math.max(0.01, progressPct)) * 100;
        const remainingSec = Math.max(0, Math.round(totalEstSec - elapsedSec));

        onProgress?.({
          status: 'rendering',
          progress: progressPct,
          timeRemaining: `${remainingSec}s`,
        });

        // Use setTimeout for accurate frame timing
        setTimeout(renderStep, (frameDuration * 1000) / 1.5);
      };

      renderStep();
    } catch (err) {
      console.error('Export video error:', err);
      const errMsg = err instanceof Error ? err.message : 'Failed to export video';
      onProgress?.({ status: 'error', progress: 0, error: errMsg });
      reject(err);
    }
  });
}
