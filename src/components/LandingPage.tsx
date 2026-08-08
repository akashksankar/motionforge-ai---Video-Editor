import React from 'react';
import {
  Film,
  Sparkles,
  Zap,
  Music,
  Maximize2,
  Sliders,
  Play,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Wand2,
  Radio,
  Layers,
  ChevronRight,
} from 'lucide-react';
import { SAMPLE_PHOTO_PACKS } from '../data/sampleAssets';

interface LandingPageProps {
  onStartNewProject: () => void;
  onLoadSamplePack: (packIndex: number) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onStartNewProject,
  onLoadSamplePack,
}) => {
  return (
    <div className="min-h-screen bg-[#070709] text-neutral-100 flex flex-col font-sans selection:bg-indigo-500/30">
      {/* Top Navigation */}
      <nav className="h-16 border-b border-[#181820] px-6 lg:px-12 flex items-center justify-between bg-[#0a0a0d]/80 backdrop-blur-md sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-violet-500 flex items-center justify-center shadow-lg shadow-indigo-500/25">
            <Film className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-xl tracking-tight text-white">
            MotionForge <span className="text-indigo-400 font-medium text-xs px-2 py-0.5 bg-indigo-500/10 rounded-full border border-indigo-500/20">SaaS</span>
          </span>
        </div>

        <div className="hidden md:flex items-center gap-8 text-sm text-neutral-400 font-medium">
          <a href="#features" className="hover:text-white transition-colors">Features</a>
          <a href="#styles" className="hover:text-white transition-colors">Editing Styles</a>
          <a href="#how-it-works" className="hover:text-white transition-colors">How It Works</a>
          <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onStartNewProject}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-semibold text-sm shadow-lg shadow-indigo-600/30 flex items-center gap-2 transition-all active:scale-95 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            Launch Editor
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-20 pb-16 px-6 lg:px-12 max-w-7xl mx-auto text-center flex flex-col items-center">
        {/* Glow background effect */}
        <div className="absolute top-12 left-1/2 -translate-x-1/2 w-96 h-96 bg-indigo-600/15 rounded-full blur-3xl pointer-events-none" />

        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#13131b] border border-[#252535] text-xs font-semibold text-indigo-300 mb-8 shadow-sm">
          <Wand2 className="w-3.5 h-3.5 text-indigo-400" />
          <span>Automatic Photo-to-Video AI Engine v2.5</span>
        </div>

        <h1 className="text-4xl md:text-6xl lg:text-7xl font-extrabold tracking-tight text-white max-w-4xl leading-[1.1]">
          Turn Your Photos Into <span className="bg-gradient-to-r from-indigo-400 via-violet-300 to-purple-400 bg-clip-text text-transparent">Motion</span>.
        </h1>

        <p className="mt-6 text-lg md:text-xl text-neutral-400 max-w-2xl font-normal leading-relaxed">
          Upload your photos. Don't edit. Let AI analyze subjects, sync transitions to music beats, apply face-aware camera pans, and render 1080p MP4s automatically.
        </p>

        {/* Hero CTA Box */}
        <div className="mt-10 w-full max-w-2xl bg-[#0d0d12] border border-[#222230] rounded-2xl p-6 shadow-2xl shadow-indigo-950/40 relative group">
          <div className="border-2 border-dashed border-[#2a2a3c] group-hover:border-indigo-500/50 rounded-xl p-8 flex flex-col items-center justify-center transition-colors bg-[#111118]/50">
            <div className="w-14 h-14 rounded-2xl bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center mb-4 text-indigo-400 group-hover:scale-110 transition-transform">
              <Sparkles className="w-7 h-7" />
            </div>

            <h3 className="text-lg font-bold text-white mb-1">Create an AI Motion Edit</h3>
            <p className="text-xs text-neutral-400 mb-6 text-center max-w-md">
              Drop your photos & MP3 track here to auto-generate a video timeline in seconds
            </p>

            <button
              onClick={onStartNewProject}
              className="px-7 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm shadow-xl shadow-indigo-600/30 flex items-center gap-2 transition-all active:scale-95 cursor-pointer"
            >
              <Zap className="w-4 h-4 fill-white" />
              Open Editor Dashboard
              <ArrowRight className="w-4 h-4 ml-1" />
            </button>
          </div>

          {/* Quick Demo Starter Packs */}
          <div className="mt-5 pt-4 border-t border-[#1a1a24] flex flex-col sm:flex-row items-center justify-between gap-3 text-left">
            <span className="text-xs font-semibold text-neutral-400 flex items-center gap-1.5">
              <Radio className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
              Instant Demo Presets:
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {SAMPLE_PHOTO_PACKS.map((pack, idx) => (
                <button
                  key={pack.name}
                  onClick={() => onLoadSamplePack(idx)}
                  className="px-3 py-1.5 rounded-lg bg-[#181822] hover:bg-[#222230] text-xs font-medium text-neutral-300 border border-[#272738] transition-all hover:border-indigo-500/40 flex items-center gap-1.5 cursor-pointer"
                >
                  <Play className="w-3 h-3 text-indigo-400 fill-indigo-400" />
                  {pack.name.split(' ')[0]} Pack
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Feature Grid Section */}
      <section id="features" className="py-16 px-6 lg:px-12 max-w-7xl mx-auto w-full">
        <div className="text-center mb-12">
          <span className="text-xs font-bold uppercase tracking-widest text-indigo-400">Built for Creators</span>
          <h2 className="text-3xl md:text-4xl font-bold text-white mt-2">Professional Video AI Pipeline</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-[#0f0f15] border border-[#1e1e2a] rounded-2xl p-6 hover:border-indigo-500/30 transition-colors">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-4">
              <Wand2 className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Face-Aware Safe Framing</h3>
            <p className="text-sm text-neutral-400 leading-relaxed">
              Computer vision algorithms identify faces and subjects to adjust camera zooms and pans, ensuring faces are never cropped out.
            </p>
          </div>

          <div className="bg-[#0f0f15] border border-[#1e1e2a] rounded-2xl p-6 hover:border-indigo-500/30 transition-colors">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-4">
              <Music className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Beat-Synchronized Cuts</h3>
            <p className="text-sm text-neutral-400 leading-relaxed">
              Analyzes BPM and onset transients in your MP3/WAV soundtrack to snap transitions and cuts to musical energy drops.
            </p>
          </div>

          <div className="bg-[#0f0f15] border border-[#1e1e2a] rounded-2xl p-6 hover:border-indigo-500/30 transition-colors">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-4">
              <Layers className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Modular Motion Templates</h3>
            <p className="text-sm text-neutral-400 leading-relaxed">
              Choose from Romantic, Cinematic, Fashion, and Instagram Reels templates with custom cubic-bézier easing and motion blur.
            </p>
          </div>
        </div>
      </section>

      {/* Editing Styles Showcase */}
      <section id="styles" className="py-16 px-6 lg:px-12 max-w-7xl mx-auto w-full bg-[#0a0a0e] rounded-3xl border border-[#1a1a24] my-8">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold text-white">Select Your Visual Vibe</h2>
          <p className="text-sm text-neutral-400 mt-2">Customizable styles with unique transitions, color treatments, and motion curves</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { name: 'Cinematic', desc: 'Slow camera drift & anamorphic crop', color: 'from-amber-500/20 to-orange-500/10' },
            { name: 'Beat Edit', desc: 'Fast energy cuts synced to bass drops', color: 'from-indigo-500/20 to-purple-500/10' },
            { name: 'Romantic', desc: 'Soft lighting, warm leaks & slow zooms', color: 'from-rose-500/20 to-pink-500/10' },
            { name: 'Fashion Lookbook', desc: 'High contrast whip pans & flash cuts', color: 'from-violet-500/20 to-indigo-500/10' },
          ].map((style) => (
            <div key={style.name} className={`bg-gradient-to-b ${style.color} border border-[#222232] rounded-xl p-4 flex flex-col justify-between`}>
              <div>
                <span className="text-xs font-bold text-indigo-300 uppercase tracking-wider">Style</span>
                <h4 className="text-base font-bold text-white mt-1">{style.name}</h4>
                <p className="text-xs text-neutral-400 mt-1">{style.desc}</p>
              </div>
              <button
                onClick={onStartNewProject}
                className="mt-4 text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 cursor-pointer"
              >
                Apply Style <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing Section Placeholder */}
      <section id="pricing" className="py-16 px-6 lg:px-12 max-w-7xl mx-auto w-full">
        <div className="text-center mb-12">
          <span className="text-xs font-bold uppercase tracking-widest text-indigo-400">Flexible SaaS Plans</span>
          <h2 className="text-3xl font-bold text-white mt-2">Simple, Transparent Pricing</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {/* Free Tier */}
          <div className="bg-[#0d0d12] border border-[#20202d] rounded-2xl p-6 flex flex-col justify-between">
            <div>
              <h3 className="text-lg font-bold text-white">Starter</h3>
              <p className="text-xs text-neutral-400 mt-1">Perfect for trying MotionForge AI</p>
              <div className="text-3xl font-extrabold text-white mt-4">$0 <span className="text-xs font-normal text-neutral-400">/mo</span></div>
              <ul className="mt-6 space-y-2.5 text-xs text-neutral-300">
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> 720p & 1080p Video Exports</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Auto Beat Syncing</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Standard Motion Templates</li>
              </ul>
            </div>
            <button onClick={onStartNewProject} className="mt-8 py-2.5 rounded-xl bg-[#181824] hover:bg-[#222232] text-xs font-bold text-white border border-[#2a2a3c] transition-colors cursor-pointer">
              Get Started Free
            </button>
          </div>

          {/* Pro Tier */}
          <div className="bg-[#11111a] border-2 border-indigo-500 rounded-2xl p-6 flex flex-col justify-between shadow-xl shadow-indigo-600/10 relative">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-indigo-600 text-[10px] font-extrabold tracking-wider text-white uppercase">
              Most Popular
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Pro Creator</h3>
              <p className="text-xs text-neutral-400 mt-1">For social media managers & video creators</p>
              <div className="text-3xl font-extrabold text-white mt-4">$19 <span className="text-xs font-normal text-neutral-400">/mo</span></div>
              <ul className="mt-6 space-y-2.5 text-xs text-neutral-300">
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> 60 FPS 1080p Ultra Exports</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Unlimited AI Re-generations</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Natural Language AI Assistant</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Face Lock Framing System</li>
              </ul>
            </div>
            <button onClick={onStartNewProject} className="mt-8 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white shadow-lg shadow-indigo-600/30 transition-colors cursor-pointer">
              Launch Pro Editor
            </button>
          </div>

          {/* Studio Tier */}
          <div className="bg-[#0d0d12] border border-[#20202d] rounded-2xl p-6 flex flex-col justify-between">
            <div>
              <h3 className="text-lg font-bold text-white">Studio</h3>
              <p className="text-xs text-neutral-400 mt-1">For agencies & production teams</p>
              <div className="text-3xl font-extrabold text-white mt-4">$49 <span className="text-xs font-normal text-neutral-400">/mo</span></div>
              <ul className="mt-6 space-y-2.5 text-xs text-neutral-300">
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Custom Motion Presets</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Batch Video Generation</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Priority Server Rendering</li>
              </ul>
            </div>
            <button onClick={onStartNewProject} className="mt-8 py-2.5 rounded-xl bg-[#181824] hover:bg-[#222232] text-xs font-bold text-white border border-[#2a2a3c] transition-colors cursor-pointer">
              Contact Sales
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-[#181820] py-8 px-6 lg:px-12 text-center text-xs text-neutral-500">
        <p>© 2026 MotionForge AI. Turn Your Photos Into Motion.</p>
      </footer>
    </div>
  );
};
