import React, { useEffect, useRef, useState } from 'react';
import { Header } from './components/Header';
import { LandingPage } from './components/LandingPage';
import { PhotoUploader } from './components/PhotoUploader';
import { AudioUploader } from './components/AudioUploader';
import { VideoPlayer } from './components/VideoPlayer';
import { StyleSelector } from './components/StyleSelector';
import { AIAssistant } from './components/AIAssistant';
import { TimelineComponent } from './components/Timeline';
import { ExportModal } from './components/ExportModal';
import { AIAnalysisModal } from './components/AIAnalysisModal';
import { ProjectManagerModal } from './components/ProjectManagerModal';
import {
  AspectRatio,
  AudioAsset,
  Clip,
  ColorTreatment,
  EditingStyle,
  PhotoAsset,
  Project,
  Timeline,
} from './types';
import { SAMPLE_AUDIO_TRACKS, SAMPLE_PHOTO_PACKS } from './data/sampleAssets';
import { generateAutoTimeline } from './utils/templateGenerator';

export default function App() {
  const [view, setView] = useState<'landing' | 'editor'>('landing');

  // Projects state
  const [projects, setProjects] = useState<Project[]>(() => {
    try {
      const saved = localStorage.getItem('motionforge_projects');
      if (saved) return JSON.parse(saved);
    } catch {}
    return [];
  });

  const [activeProject, setActiveProject] = useState<Project>(() => {
    const defaultPack = SAMPLE_PHOTO_PACKS[0];
    const defaultAudio = SAMPLE_AUDIO_TRACKS[0];
    const initialTimeline = generateAutoTimeline(defaultPack.photos, defaultAudio, 'cinematic');

    return {
      id: `proj_${Date.now()}`,
      name: 'Cinematic Travel Reel',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      photos: defaultPack.photos,
      audio: defaultAudio,
      timeline: initialTimeline,
    };
  });

  // Preloaded HTML Image Element map for high FPS Canvas rendering
  const [imagesMap, setImagesMap] = useState<Map<string, HTMLImageElement>>(new Map());

  // Video Player state
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [showFaceOverlay, setShowFaceOverlay] = useState<boolean>(false);
  const [selectedClipId, setSelectedClipId] = useState<string | undefined>(undefined);

  // Modals
  const [isExportOpen, setIsExportOpen] = useState<boolean>(false);
  const [isAnalysisOpen, setIsAnalysisOpen] = useState<boolean>(false);
  const [isProjectsOpen, setIsProjectsOpen] = useState<boolean>(false);

  // Audio HTML Element reference
  const audioElementRef = useRef<HTMLAudioElement | null>(null);

  // Save projects to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('motionforge_projects', JSON.stringify(projects));
    } catch {}
  }, [projects]);

  // Preload Image elements whenever photos change
  useEffect(() => {
    const newMap = new Map<string, HTMLImageElement>();
    activeProject.photos.forEach((photo) => {
      const img = new Image();
      img.src = photo.url;
      newMap.set(photo.id, img);
      newMap.set(photo.url, img);
    });
    setImagesMap(newMap);
  }, [activeProject.photos]);

  // Handle Playhead Animation Loop
  useEffect(() => {
    let animId: number;
    let lastTime = performance.now();

    const loop = (now: number) => {
      if (isPlaying) {
        const delta = (now - lastTime) / 1000;
        setCurrentTime((prevTime) => {
          const nextTime = prevTime + delta;
          if (nextTime >= (activeProject.timeline.duration || 10)) {
            setIsPlaying(false);
            return 0;
          }
          return nextTime;
        });
      }
      lastTime = now;
      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [isPlaying, activeProject.timeline.duration]);

  // Helper to sync changes into active project
  const updateProjectTimeline = (newTimeline: Timeline) => {
    setActiveProject((prev) => {
      const updated = {
        ...prev,
        updatedAt: new Date().toISOString(),
        timeline: newTimeline,
      };
      setProjects((all) => all.map((p) => (p.id === prev.id ? updated : p)));
      return updated;
    });
  };

  // Regeneration trigger
  const handleRegenerateTimeline = () => {
    const newTl = generateAutoTimeline(
      activeProject.photos,
      activeProject.audio,
      activeProject.timeline.style,
      {
        beatSync: activeProject.timeline.beatSync,
        motionIntensity: activeProject.timeline.motionIntensity,
        cutFrequency: activeProject.timeline.cutFrequency,
        aspectRatio: activeProject.timeline.aspectRatio,
      }
    );
    updateProjectTimeline(newTl);
    setCurrentTime(0);
  };

  // Load sample pack
  const handleLoadSamplePack = (packIdx: number) => {
    const pack = SAMPLE_PHOTO_PACKS[packIdx] || SAMPLE_PHOTO_PACKS[0];
    const audio = SAMPLE_AUDIO_TRACKS[packIdx % SAMPLE_AUDIO_TRACKS.length];
    const style: EditingStyle = packIdx === 1 ? 'fashion' : packIdx === 2 ? 'romantic' : 'cinematic';

    const newTimeline = generateAutoTimeline(pack.photos, audio, style);
    const newProj: Project = {
      id: `proj_${Date.now()}`,
      name: pack.name,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      photos: pack.photos,
      audio,
      timeline: newTimeline,
    };

    setActiveProject(newProj);
    setProjects((prev) => [...prev.filter((p) => p.id !== newProj.id), newProj]);
    setView('editor');
    setCurrentTime(0);
  };

  // Photo handlers
  const handleAddPhotos = (newPhotos: PhotoAsset[]) => {
    const updatedPhotos = [...activeProject.photos, ...newPhotos];
    const updatedTimeline = generateAutoTimeline(
      updatedPhotos,
      activeProject.audio,
      activeProject.timeline.style,
      {
        beatSync: activeProject.timeline.beatSync,
        motionIntensity: activeProject.timeline.motionIntensity,
        cutFrequency: activeProject.timeline.cutFrequency,
        aspectRatio: activeProject.timeline.aspectRatio,
      }
    );

    setActiveProject((prev) => ({
      ...prev,
      photos: updatedPhotos,
      timeline: updatedTimeline,
    }));
  };

  const handleRemovePhoto = (photoId: string) => {
    const updatedPhotos = activeProject.photos.filter((p) => p.id !== photoId);
    const updatedTimeline = generateAutoTimeline(
      updatedPhotos,
      activeProject.audio,
      activeProject.timeline.style
    );

    setActiveProject((prev) => ({
      ...prev,
      photos: updatedPhotos,
      timeline: updatedTimeline,
    }));
  };

  // Audio handlers
  const handleSetAudio = (audio: AudioAsset) => {
    const updatedTimeline = generateAutoTimeline(
      activeProject.photos,
      audio,
      activeProject.timeline.style,
      { beatSync: true }
    );

    setActiveProject((prev) => ({
      ...prev,
      audio,
      timeline: updatedTimeline,
    }));
  };

  const handleToggleBeatSync = () => {
    const newSync = !activeProject.timeline.beatSync;
    const updatedTimeline = generateAutoTimeline(
      activeProject.photos,
      activeProject.audio,
      activeProject.timeline.style,
      { beatSync: newSync }
    );

    updateProjectTimeline(updatedTimeline);
  };

  // Style handlers
  const handleChangeStyle = (style: EditingStyle) => {
    const updatedTimeline = generateAutoTimeline(
      activeProject.photos,
      activeProject.audio,
      style,
      {
        beatSync: activeProject.timeline.beatSync,
        motionIntensity: activeProject.timeline.motionIntensity,
        cutFrequency: activeProject.timeline.cutFrequency,
        aspectRatio: activeProject.timeline.aspectRatio,
      }
    );
    updateProjectTimeline(updatedTimeline);
  };

  const handleChangeStyleParams = (params: {
    motionIntensity?: number;
    transitionIntensity?: number;
    cutFrequency?: number;
  }) => {
    const updatedTimeline = generateAutoTimeline(
      activeProject.photos,
      activeProject.audio,
      activeProject.timeline.style,
      {
        beatSync: activeProject.timeline.beatSync,
        motionIntensity: params.motionIntensity ?? activeProject.timeline.motionIntensity,
        transitionIntensity: params.transitionIntensity ?? activeProject.timeline.transitionIntensity,
        cutFrequency: params.cutFrequency ?? activeProject.timeline.cutFrequency,
        aspectRatio: activeProject.timeline.aspectRatio,
      }
    );
    updateProjectTimeline(updatedTimeline);
  };

  const handleChangeGlobalColorTreatment = (color: ColorTreatment) => {
    const updatedClips = activeProject.timeline.clips.map((c) => ({
      ...c,
      colorTreatment: color,
    }));
    updateProjectTimeline({
      ...activeProject.timeline,
      clips: updatedClips,
    });
  };

  // Clip Timeline edits
  const handleUpdateClip = (clipId: string, updates: Partial<Clip>) => {
    const updatedClips = activeProject.timeline.clips.map((c) =>
      c.id === clipId ? { ...c, ...updates } : c
    );
    updateProjectTimeline({
      ...activeProject.timeline,
      clips: updatedClips,
    });
  };

  const handleDeleteClip = (clipId: string) => {
    const updatedClips = activeProject.timeline.clips.filter((c) => c.id !== clipId);
    let startAcc = 0;
    const recalculated = updatedClips.map((c) => {
      const updated = { ...c, start: startAcc };
      startAcc += c.duration;
      return updated;
    });

    updateProjectTimeline({
      ...activeProject.timeline,
      clips: recalculated,
      duration: startAcc,
    });
  };

  const handleReorderClips = (fromIdx: number, toIdx: number) => {
    const clips = [...activeProject.timeline.clips];
    const [moved] = clips.splice(fromIdx, 1);
    clips.splice(toIdx, 0, moved);

    let startAcc = 0;
    const recalculated = clips.map((c) => {
      const updated = { ...c, start: startAcc };
      startAcc += c.duration;
      return updated;
    });

    updateProjectTimeline({
      ...activeProject.timeline,
      clips: recalculated,
    });
  };

  // Hidden HTML Audio element for Soundtrack sync
  return (
    <div className="min-h-screen bg-[#07070a] text-neutral-100 flex flex-col overflow-hidden">
      {activeProject.audio?.url && (
        <audio
          ref={audioElementRef}
          src={activeProject.audio.url}
          preload="auto"
        />
      )}

      {view === 'landing' ? (
        <LandingPage
          onStartNewProject={() => setView('editor')}
          onLoadSamplePack={handleLoadSamplePack}
        />
      ) : (
        /* Main Editor Dashboard View */
        <div className="flex flex-col h-screen overflow-hidden">
          {/* Top Header */}
          <Header
            projectName={activeProject.name}
            onRenameProject={(name) =>
              setActiveProject((prev) => ({ ...prev, name }))
            }
            aspectRatio={activeProject.timeline.aspectRatio}
            onChangeAspectRatio={(aspectRatio: AspectRatio) => {
              const updatedTimeline = generateAutoTimeline(
                activeProject.photos,
                activeProject.audio,
                activeProject.timeline.style,
                { aspectRatio }
              );
              updateProjectTimeline(updatedTimeline);
            }}
            showFaceOverlay={showFaceOverlay}
            onToggleFaceOverlay={() => setShowFaceOverlay(!showFaceOverlay)}
            onRegenerateEdit={handleRegenerateTimeline}
            onOpenProjects={() => setIsProjectsOpen(true)}
            onOpenExport={() => setIsExportOpen(true)}
            onReturnToLanding={() => setView('landing')}
          />

          {/* Editor Grid Body */}
          <div className="flex-1 flex overflow-hidden">
            {/* Left Panel: Project Assets (Photos & Audio) */}
            <aside className="w-80 bg-[#09090d] border-r border-[#1a1a26] p-4 flex flex-col gap-5 overflow-y-auto custom-scrollbar select-none">
              <PhotoUploader
                photos={activeProject.photos}
                onAddPhotos={handleAddPhotos}
                onRemovePhoto={handleRemovePhoto}
                onOpenAnalysisModal={() => setIsAnalysisOpen(true)}
                onLoadSamplePack={handleLoadSamplePack}
              />

              <div className="h-px bg-[#181824]" />

              <AudioUploader
                audio={activeProject.audio}
                onSetAudio={handleSetAudio}
                beatSync={activeProject.timeline.beatSync}
                onToggleBeatSync={handleToggleBeatSync}
              />
            </aside>

            {/* Center Panel: Real-time Interactive Video Stage */}
            <main className="flex-1 flex flex-col overflow-hidden relative">
              <VideoPlayer
                timeline={activeProject.timeline}
                imagesMap={imagesMap}
                audioElement={audioElementRef.current}
                currentTime={currentTime}
                onSeek={(t) => setCurrentTime(t)}
                isPlaying={isPlaying}
                onTogglePlay={() => setIsPlaying(!isPlaying)}
                showFaceOverlay={showFaceOverlay}
              />
            </main>

            {/* Right Panel: AI Edit Settings & AI Assistant */}
            <aside className="w-80 bg-[#09090d] border-l border-[#1a1a26] p-4 flex flex-col gap-4 overflow-y-auto custom-scrollbar select-none">
              <StyleSelector
                timeline={activeProject.timeline}
                onChangeStyle={handleChangeStyle}
                onChangeParams={handleChangeStyleParams}
                onChangeColorTreatment={handleChangeGlobalColorTreatment}
              />

              <AIAssistant
                timeline={activeProject.timeline}
                onApplyAITimeline={(newTimeline, summary) => {
                  updateProjectTimeline(newTimeline);
                }}
              />
            </aside>
          </div>

          {/* Bottom Panel: Multitrack Timeline */}
          <TimelineComponent
            timeline={activeProject.timeline}
            imagesMap={imagesMap}
            currentTime={currentTime}
            onSeek={(t) => setCurrentTime(t)}
            onUpdateClip={handleUpdateClip}
            onDeleteClip={handleDeleteClip}
            onReorderClips={handleReorderClips}
            onSelectClip={(id) => setSelectedClipId(id)}
            selectedClipId={selectedClipId}
          />
        </div>
      )}

      {/* Modals */}
      <ExportModal
        timeline={activeProject.timeline}
        imagesMap={imagesMap}
        audioElement={audioElementRef.current}
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
      />

      <AIAnalysisModal
        photos={activeProject.photos}
        isOpen={isAnalysisOpen}
        onClose={() => setIsAnalysisOpen(false)}
      />

      <ProjectManagerModal
        projects={projects}
        activeProjectId={activeProject.id}
        isOpen={isProjectsOpen}
        onClose={() => setIsProjectsOpen(false)}
        onSelectProject={(projId) => {
          const found = projects.find((p) => p.id === projId);
          if (found) {
            setActiveProject(found);
            setCurrentTime(0);
          }
        }}
        onCreateNewProject={() => {
          const newProj: Project = {
            id: `proj_${Date.now()}`,
            name: 'New Motion Project',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            photos: [],
            timeline: generateAutoTimeline([]),
          };
          setActiveProject(newProj);
          setProjects((prev) => [...prev, newProj]);
          setView('editor');
        }}
        onDeleteProject={(projId) => {
          setProjects((prev) => prev.filter((p) => p.id !== projId));
        }}
        onLoadSamplePreset={handleLoadSamplePack}
      />
    </div>
  );
}
