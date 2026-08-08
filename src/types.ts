export type AspectRatio = '9:16' | '4:5' | '1:1' | '16:9';

export type MotionType = 
  | 'zoom_in' 
  | 'zoom_out' 
  | 'pan_left' 
  | 'pan_right' 
  | 'pan_up' 
  | 'pan_down' 
  | 'push_in' 
  | 'pull_out' 
  | 'parallax' 
  | 'camera_shake' 
  | 'slow_drift' 
  | 'face_zoom' 
  | 'elastic_bounce';

export type TransitionType = 
  | 'none' 
  | 'crossfade' 
  | 'zoom' 
  | 'blur' 
  | 'flash' 
  | 'swipe' 
  | 'slide' 
  | 'whip' 
  | 'light_leak' 
  | 'glitch' 
  | 'card_flip' 
  | 'page_curl';

export type ColorTreatment = 
  | 'none' 
  | 'warm' 
  | 'cool' 
  | 'cinematic' 
  | 'vintage' 
  | 'vibrant' 
  | 'monochrome' 
  | 'cyberpunk' 
  | 'hdr';

export type OverlayEffect =
  | 'none'
  | 'film_grain'
  | 'light_leak'
  | 'vignette'
  | 'letterbox'
  | 'chromatic_aberration'
  | 'bokeh'
  | 'dust_particles';

export type EasingType = 'linear' | 'easeIn' | 'easeOut' | 'easeInOut' | 'cubicBezier' | 'elastic' | 'bounce';

export type EditingStyle = 
  | 'romantic' 
  | 'cinematic' 
  | 'beat_edit' 
  | 'emotional' 
  | 'fashion' 
  | 'travel' 
  | 'wedding' 
  | 'reels' 
  | 'custom';

export interface FaceBoundingBox {
  x: number; // Percentage 0-1
  y: number; // Percentage 0-1
  width: number; // Percentage 0-1
  height: number; // Percentage 0-1
}

export interface PhotoAsset {
  id: string;
  name: string;
  url: string;
  width: number;
  height: number;
  faceCount: number;
  faces: FaceBoundingBox[];
  subjectPosition: 'center' | 'left' | 'right' | 'top' | 'bottom';
  orientation: 'portrait' | 'landscape' | 'square';
  qualityScore: number; // 0-100
  blurScore: number; // 0-100 lower is sharper
  brightness: number; // 0-100
  tags: string[];
  analyzed: boolean;
  file?: File;
}

export interface AudioAsset {
  id: string;
  name: string;
  url: string;
  duration: number; // seconds
  bpm: number;
  beats: number[]; // timestamps in seconds
  energyProfile: number[]; // normalized 0-1 energy over time
  peaks: number[];
  style: string;
  isSample?: boolean;
}

export interface ClipMotionProps {
  type: MotionType;
  fromScale: number;
  toScale: number;
  startX: number; // Offset % -0.5 to 0.5
  startY: number; // Offset %
  endX: number;
  endY: number;
  rotationStart: number; // degrees
  rotationEnd: number;
  easing: EasingType;
}

export interface Clip {
  id: string;
  photoId: string;
  photoUrl: string;
  photoName: string;
  start: number; // Start timestamp in timeline (seconds)
  duration: number; // Clip duration (seconds)
  motion: ClipMotionProps;
  transition: {
    type: TransitionType;
    duration: number; // seconds
  };
  colorTreatment: ColorTreatment;
  overlayEffect: OverlayEffect;
  shakeIntensity: number; // 0-10
  focusTarget?: { x: number; y: number }; // Relative face coordinates for camera tracking
  titleOverlay?: {
    text: string;
    position: 'top' | 'center' | 'bottom';
  };
}

export interface Timeline {
  width: number;
  height: number;
  aspectRatio: AspectRatio;
  fps: 30 | 60;
  duration: number; // Total timeline duration (seconds)
  audioAssetId?: string;
  audioUrl?: string;
  clips: Clip[];
  beatSync: boolean;
  style: EditingStyle;
  motionIntensity: number; // 1-10
  transitionIntensity: number; // 1-10
  cutFrequency: number; // 1-10 (slow to fast cuts)
  volume: number; // 0-1
}

export interface Project {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  photos: PhotoAsset[];
  audio?: AudioAsset;
  timeline: Timeline;
  thumbnail?: string;
}

export interface AIAnalysisResponse {
  facesDetected: number;
  subjectDescription: string;
  recommendedStyle: EditingStyle;
  suggestedPacing: 'slow' | 'medium' | 'fast';
  photoScores: { photoId: string; quality: number; facialFocus: string; tag: string }[];
}

export interface AIEssistantMessage {
  id: string;
  sender: 'user' | 'ai' | 'system';
  text: string;
  timestamp: string;
  timelineChangesSummary?: string;
}
