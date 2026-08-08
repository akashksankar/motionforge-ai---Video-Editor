import React, { useRef } from 'react';
import { Music, Upload, CheckCircle2, Zap, Radio, Volume2 } from 'lucide-react';
import { AudioAsset } from '../types';
import { analyzeAudioFile } from '../utils/audioAnalyzer';
import { SAMPLE_AUDIO_TRACKS } from '../data/sampleAssets';

interface AudioUploaderProps {
  audio?: AudioAsset;
  onSetAudio: (audio: AudioAsset) => void;
  beatSync: boolean;
  onToggleBeatSync: () => void;
}

export const AudioUploader: React.FC<AudioUploaderProps> = ({
  audio,
  onSetAudio,
  beatSync,
  onToggleBeatSync,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleAudioUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const id = `audio_${Date.now()}`;
    const analyzed = await analyzeAudioFile(file, id, file.name);
    onSetAudio(analyzed);
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-neutral-300 uppercase tracking-wider flex items-center gap-1.5">
          <Music className="w-4 h-4 text-indigo-400" />
          Soundtrack & Beat Sync
        </span>

        {/* Beat Sync Toggle Button */}
        <button
          onClick={onToggleBeatSync}
          className={`px-2.5 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
            beatSync
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'bg-[#181822] text-neutral-400 hover:text-white border border-[#272738]'
          }`}
          title="Align clip transitions to music beat drops"
        >
          <Zap className="w-3 h-3 fill-current" />
          Beat Sync: {beatSync ? 'ON' : 'OFF'}
        </button>
      </div>

      {/* Selected Audio Box */}
      {audio ? (
        <div className="bg-[#0e0e14] border border-indigo-500/40 rounded-xl p-3 flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-600/20 text-indigo-400 flex items-center justify-center border border-indigo-500/30">
                <Music className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white truncate max-w-[180px]">{audio.name}</h4>
                <span className="text-[10px] text-neutral-400 font-mono">
                  {audio.duration.toFixed(1)}s • {audio.bpm} BPM
                </span>
              </div>
            </div>

            <button
              onClick={() => fileInputRef.current?.click()}
              className="text-[11px] text-indigo-400 hover:text-indigo-300 underline font-medium cursor-pointer"
            >
              Change
            </button>
          </div>

          {/* Visual Waveform Peak Graph */}
          <div className="h-8 bg-[#14141d] rounded-lg p-1 flex items-center gap-0.5 overflow-hidden">
            {audio.peaks.map((p, idx) => (
              <div
                key={idx}
                style={{ height: `${Math.max(15, p * 100)}%` }}
                className="flex-1 bg-indigo-500/70 rounded-full"
              />
            ))}
          </div>
        </div>
      ) : (
        /* Upload or Select Sample Track */
        <div className="bg-[#0c0c12] border border-[#232332] rounded-xl p-3 flex flex-col gap-2.5">
          <button
            onClick={() => fileInputRef.current?.click()}
            className="w-full py-2.5 rounded-lg border border-dashed border-[#333348] hover:border-indigo-500/50 hover:bg-[#12121c] text-xs font-medium text-neutral-300 flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Upload className="w-4 h-4 text-indigo-400" />
            Upload Custom MP3 / WAV
          </button>

          <span className="text-[10px] font-semibold text-neutral-500 uppercase tracking-wider text-center">
            Or Pick Royalty-Free Soundtrack:
          </span>

          <div className="flex flex-col gap-1.5">
            {SAMPLE_AUDIO_TRACKS.map((track) => (
              <button
                key={track.id}
                onClick={() => onSetAudio(track)}
                className="px-2.5 py-1.5 rounded-lg bg-[#12121a] hover:bg-[#1a1a26] text-xs font-medium text-neutral-300 border border-[#20202e] flex items-center justify-between transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <Radio className="w-3.5 h-3.5 text-indigo-400" />
                  <span className="text-white font-semibold">{track.name}</span>
                </div>
                <span className="text-[10px] text-indigo-300 font-mono">{track.bpm} BPM</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="audio/mp3,audio/wav,audio/m4a"
        onChange={handleAudioUpload}
        className="hidden"
      />
    </div>
  );
};
