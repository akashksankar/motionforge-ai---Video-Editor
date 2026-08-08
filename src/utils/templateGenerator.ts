import {
  AudioAsset,
  Clip,
  ColorTreatment,
  EditingStyle,
  MotionType,
  OverlayEffect,
  PhotoAsset,
  Timeline,
  TransitionType,
} from '../types';

export function generateAutoTimeline(
  photos: PhotoAsset[],
  audio?: AudioAsset,
  style: EditingStyle = 'cinematic',
  options: {
    beatSync?: boolean;
    motionIntensity?: number;
    transitionIntensity?: number;
    cutFrequency?: number;
    aspectRatio?: '9:16' | '4:5' | '1:1' | '16:9';
    targetDuration?: number;
  } = {}
): Timeline {
  const beatSync = options.beatSync ?? true;
  const motionIntensity = options.motionIntensity ?? 6;
  const transitionIntensity = options.transitionIntensity ?? 6;
  const cutFrequency = options.cutFrequency ?? 5;
  const aspectRatio = options.aspectRatio ?? '9:16';

  // Determine base clip duration based on editing style and cutFrequency
  let baseClipDuration = 2.0;
  if (style === 'beat_edit' || style === 'reels' || style === 'fashion') {
    baseClipDuration = 0.8 + (10 - cutFrequency) * 0.15; // 0.8s - 1.5s
  } else if (style === 'cinematic' || style === 'travel') {
    baseClipDuration = 1.8 + (10 - cutFrequency) * 0.25; // 1.8s - 3.0s
  } else if (style === 'romantic' || style === 'wedding' || style === 'emotional') {
    baseClipDuration = 2.2 + (10 - cutFrequency) * 0.3; // 2.2s - 3.7s
  }

  // Style specific defaults
  const colorTreatmentMap: Record<EditingStyle, ColorTreatment> = {
    romantic: 'warm',
    cinematic: 'cinematic',
    beat_edit: 'cyberpunk',
    emotional: 'vintage',
    fashion: 'vibrant',
    travel: 'hdr',
    wedding: 'warm',
    reels: 'vibrant',
    custom: 'none',
  };

  const overlayEffectMap: Record<EditingStyle, OverlayEffect> = {
    romantic: 'light_leak',
    cinematic: 'vignette',
    beat_edit: 'film_grain',
    emotional: 'vignette',
    fashion: 'none',
    travel: 'vignette',
    wedding: 'light_leak',
    reels: 'none',
    custom: 'none',
  };

  const defaultTransitions: Record<EditingStyle, TransitionType[]> = {
    romantic: ['crossfade', 'light_leak', 'blur'],
    cinematic: ['crossfade', 'zoom', 'blur'],
    beat_edit: ['flash', 'whip', 'glitch', 'zoom'],
    emotional: ['crossfade', 'blur'],
    fashion: ['slide', 'zoom', 'flash', 'whip'],
    travel: ['zoom', 'swipe', 'crossfade'],
    wedding: ['crossfade', 'light_leak', 'card_flip'],
    reels: ['whip', 'flash', 'zoom', 'glitch'],
    custom: ['crossfade', 'zoom'],
  };

  const clips: Clip[] = [];
  let currentTime = 0;
  const beats = audio && audio.beats.length > 0 ? audio.beats : [];

  // Generate clips
  const validPhotos = photos.length > 0 ? photos : [];

  for (let i = 0; i < validPhotos.length; i++) {
    const photo = validPhotos[i];

    // Calculate clip duration with beat syncing if enabled
    let clipDur = baseClipDuration;

    if (beatSync && beats.length > 0) {
      // Find beat closest to currentTime + baseClipDuration
      const targetTime = currentTime + baseClipDuration;
      let closestBeat = targetTime;
      let minDiff = Infinity;

      for (const beat of beats) {
        if (beat > currentTime + 0.5) {
          const diff = Math.abs(beat - targetTime);
          if (diff < minDiff) {
            minDiff = diff;
            closestBeat = beat;
          }
        }
      }

      if (minDiff < 0.8) {
        clipDur = Math.max(0.6, closestBeat - currentTime);
      }
    }

    // Motion selection
    const motionType = pickOptimalMotion(photo, style, i);

    // Zoom scale factors based on motion intensity
    const scaleDelta = 0.05 + (motionIntensity / 10) * 0.18; // 0.05 to 0.23
    let fromScale = 1.0;
    let toScale = 1.0 + scaleDelta;

    if (motionType === 'zoom_out' || motionType === 'pull_out') {
      fromScale = 1.0 + scaleDelta;
      toScale = 1.0;
    } else if (motionType === 'face_zoom') {
      fromScale = 1.0;
      toScale = 1.0 + scaleDelta * 1.3;
    }

    // Offsets
    let startX = 0;
    let startY = 0;
    let endX = 0;
    let endY = 0;

    if (motionType === 'pan_left') {
      startX = 0.08;
      endX = -0.08;
    } else if (motionType === 'pan_right') {
      startX = -0.08;
      endX = 0.08;
    } else if (motionType === 'pan_down') {
      startY = -0.08;
      endY = 0.08;
    } else if (motionType === 'pan_up') {
      startY = 0.08;
      endY = -0.08;
    }

    // Transitions
    const availableTrans = defaultTransitions[style];
    const transType = availableTrans[i % availableTrans.length];
    const transDuration = Math.min(clipDur * 0.35, 0.2 + (transitionIntensity / 10) * 0.3);

    // Focus target from face detection
    const focusTarget =
      photo.faces && photo.faces.length > 0
        ? {
            x: photo.faces[0].x + photo.faces[0].width / 2,
            y: photo.faces[0].y + photo.faces[0].height / 2,
          }
        : { x: 0.5, y: 0.35 };

    clips.push({
      id: `clip_${i}_${Date.now()}`,
      photoId: photo.id,
      photoUrl: photo.url,
      photoName: photo.name,
      start: Math.round(currentTime * 100) / 100,
      duration: Math.round(clipDur * 100) / 100,
      motion: {
        type: motionType,
        fromScale: Math.round(fromScale * 100) / 100,
        toScale: Math.round(toScale * 100) / 100,
        startX,
        startY,
        endX,
        endY,
        rotationStart: style === 'fashion' || style === 'beat_edit' ? (i % 2 === 0 ? -1.5 : 1.5) : 0,
        rotationEnd: 0,
        easing: style === 'beat_edit' ? 'elastic' : 'easeInOut',
      },
      transition: {
        type: transType,
        duration: Math.round(transDuration * 100) / 100,
      },
      colorTreatment: colorTreatmentMap[style] || 'none',
      overlayEffect: overlayEffectMap[style] || 'none',
      shakeIntensity: style === 'beat_edit' ? 3 : 0,
      focusTarget,
    });

    currentTime += clipDur;
  }

  const totalDuration = Math.round(currentTime * 100) / 100;

  let width = 1080;
  let height = 1920;
  if (aspectRatio === '4:5') {
    width = 1080;
    height = 1350;
  } else if (aspectRatio === '1:1') {
    width = 1080;
    height = 1080;
  } else if (aspectRatio === '16:9') {
    width = 1920;
    height = 1080;
  }

  return {
    width,
    height,
    aspectRatio,
    fps: 60,
    duration: totalDuration,
    audioAssetId: audio?.id,
    audioUrl: audio?.url,
    clips,
    beatSync,
    style,
    motionIntensity,
    transitionIntensity,
    cutFrequency,
    volume: 1.0,
  };
}

/**
 * Smart motion preset selection
 */
function pickOptimalMotion(photo: PhotoAsset, style: EditingStyle, index: number): MotionType {
  if (photo.faceCount > 0 && photo.orientation === 'portrait') {
    return index % 2 === 0 ? 'face_zoom' : 'push_in';
  }
  if (photo.orientation === 'landscape') {
    return index % 2 === 0 ? 'pan_left' : 'pan_right';
  }
  if (style === 'beat_edit' || style === 'fashion') {
    return index % 3 === 0 ? 'camera_shake' : index % 2 === 0 ? 'zoom_in' : 'pull_out';
  }
  if (style === 'romantic' || style === 'wedding') {
    return 'slow_drift';
  }

  const motions: MotionType[] = [
    'zoom_in',
    'slow_drift',
    'pan_left',
    'zoom_out',
    'pan_right',
    'push_in',
  ];
  return motions[index % motions.length];
}
