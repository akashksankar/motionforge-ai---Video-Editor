import React from 'react';
import { Sparkles, Sliders, Palette, Zap, Flame, Compass, Heart, Film } from 'lucide-react';
import { ColorTreatment, EditingStyle, Timeline } from '../types';

interface StyleSelectorProps {
  timeline: Timeline;
  onChangeStyle: (style: EditingStyle) => void;
  onChangeParams: (params: {
    motionIntensity?: number;
    transitionIntensity?: number;
    cutFrequency?: number;
  }) => void;
  onChangeColorTreatment: (color: ColorTreatment) => void;
}

export const StyleSelector: React.FC<StyleSelectorProps> = ({
  timeline,
  onChangeStyle,
  onChangeParams,
  onChangeColorTreatment,
}) => {
  const stylesList: { id: EditingStyle; name: string; desc: string; icon: any }[] = [
    { id: 'cinematic', name: 'Cinematic', desc: 'Slow camera drift & anamorphic framing', icon: Film },
    { id: 'beat_edit', name: 'Beat Edit', desc: 'Fast cuts & energy beat drops', icon: Zap },
    { id: 'romantic', name: 'Romantic', desc: 'Soft warm light leaks & gentle zooms', icon: Heart },
    { id: 'fashion', name: 'Fashion', desc: 'High-contrast whip pans & flash cuts', icon: Flame },
    { id: 'travel', name: 'Travel', desc: 'Pans & landscape motion curves', icon: Compass },
    { id: 'reels', name: 'Instagram Reel', desc: 'Vertical focus & quick pacing', icon: Sparkles },
  ];

  const colorTreatments: { id: ColorTreatment; name: string }[] = [
    { id: 'none', name: 'Natural Color' },
    { id: 'cinematic', name: 'Cinematic LUT' },
    { id: 'warm', name: 'Warm Sunset' },
    { id: 'cool', name: 'Cool Teal' },
    { id: 'vintage', name: 'Vintage Film' },
    { id: 'vibrant', name: 'Vibrant Pop' },
    { id: 'cyberpunk', name: 'Cyberpunk Neon' },
    { id: 'monochrome', name: 'B&W Contrast' },
  ];

  return (
    <div className="flex flex-col gap-4">
      {/* Editing Styles Selector Grid */}
      <div>
        <span className="text-xs font-bold text-neutral-300 uppercase tracking-wider block mb-2">
          AI Motion Template
        </span>
        <div className="grid grid-cols-2 gap-2">
          {stylesList.map((s) => {
            const Icon = s.icon;
            const isSelected = timeline.style === s.id;
            return (
              <button
                key={s.id}
                onClick={() => onChangeStyle(s.id)}
                className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? 'border-indigo-500 bg-indigo-950/40 text-white shadow-md shadow-indigo-600/20'
                    : 'border-[#20202e] bg-[#0d0d14] text-neutral-400 hover:border-indigo-500/40 hover:text-neutral-200'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Icon className={`w-4 h-4 ${isSelected ? 'text-indigo-400' : 'text-neutral-500'}`} />
                  <span className="font-bold text-xs text-white">{s.name}</span>
                </div>
                <p className="text-[10px] text-neutral-400 mt-1 leading-tight">{s.desc}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Motion Sliders */}
      <div className="bg-[#0d0d14] border border-[#1e1e2c] rounded-xl p-3 flex flex-col gap-3">
        <span className="text-xs font-bold text-neutral-300 uppercase tracking-wider flex items-center gap-1.5">
          <Sliders className="w-3.5 h-3.5 text-indigo-400" />
          Motion & Rhythm Controls
        </span>

        {/* Motion Intensity */}
        <div>
          <div className="flex justify-between text-[11px] text-neutral-300 mb-1 font-medium">
            <span>Motion Intensity</span>
            <span className="font-mono text-indigo-400 font-bold">{timeline.motionIntensity} / 10</span>
          </div>
          <input
            type="range"
            min={1}
            max={10}
            value={timeline.motionIntensity}
            onChange={(e) => onChangeParams({ motionIntensity: parseInt(e.target.value) })}
            className="w-full accent-indigo-500 cursor-pointer"
          />
        </div>

        {/* Cut Frequency */}
        <div>
          <div className="flex justify-between text-[11px] text-neutral-300 mb-1 font-medium">
            <span>Cut Frequency (Pacing)</span>
            <span className="font-mono text-indigo-400 font-bold">{timeline.cutFrequency} / 10</span>
          </div>
          <input
            type="range"
            min={1}
            max={10}
            value={timeline.cutFrequency}
            onChange={(e) => onChangeParams({ cutFrequency: parseInt(e.target.value) })}
            className="w-full accent-indigo-500 cursor-pointer"
          />
        </div>
      </div>

      {/* Global Color Treatment Selector */}
      <div className="bg-[#0d0d14] border border-[#1e1e2c] rounded-xl p-3">
        <span className="text-xs font-bold text-neutral-300 uppercase tracking-wider flex items-center gap-1.5 mb-2">
          <Palette className="w-3.5 h-3.5 text-indigo-400" />
          Global Color Filter
        </span>
        <div className="grid grid-cols-2 gap-1.5">
          {colorTreatments.map((c) => {
            const isSelected = timeline.clips.every((clip) => clip.colorTreatment === c.id);
            return (
              <button
                key={c.id}
                onClick={() => onChangeColorTreatment(c.id)}
                className={`px-2 py-1.5 rounded-lg text-xs font-medium text-left transition-colors cursor-pointer border ${
                  isSelected
                    ? 'bg-indigo-600 text-white border-indigo-400'
                    : 'bg-[#13131c] text-neutral-400 border-[#222232] hover:text-white hover:bg-[#1c1c28]'
                }`}
              >
                {c.name}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
