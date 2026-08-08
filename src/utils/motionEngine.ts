import { Clip, ColorTreatment, EasingType, MotionType, OverlayEffect, TransitionType } from '../types';

// Easing functions
export function ease(t: number, type: EasingType): number {
  const clamped = Math.max(0, Math.min(1, t));
  switch (type) {
    case 'linear':
      return clamped;
    case 'easeIn':
      return clamped * clamped * clamped;
    case 'easeOut':
      return 1 - Math.pow(1 - clamped, 3);
    case 'easeInOut':
      return clamped < 0.5
        ? 4 * clamped * clamped * clamped
        : 1 - Math.pow(-2 * clamped + 2, 3) / 2;
    case 'cubicBezier':
      return clamped * clamped * (3 - 2 * clamped);
    case 'elastic': {
      if (clamped === 0) return 0;
      if (clamped === 1) return 1;
      return Math.pow(2, -10 * clamped) * Math.sin((clamped * 10 - 0.75) * ((2 * Math.PI) / 3)) + 1;
    }
    case 'bounce': {
      const n1 = 7.5625;
      const d1 = 2.75;
      let x = clamped;
      if (x < 1 / d1) {
        return n1 * x * x;
      } else if (x < 2 / d1) {
        x -= 1.5 / d1;
        return n1 * x * x + 0.75;
      } else if (x < 2.5 / d1) {
        x -= 2.25 / d1;
        return n1 * x * x + 0.9375;
      } else {
        x -= 2.625 / d1;
        return n1 * x * x + 0.984375;
      }
    }
    default:
      return clamped;
  }
}

/**
 * Calculates safe-area scale and offset parameters so face coordinates are never cropped.
 */
export function calculateFaceAwareTransform(
  progress: number,
  clip: Clip,
  canvasWidth: number,
  canvasHeight: number,
  imgWidth: number,
  imgHeight: number
) {
  const motion = clip.motion;
  const eased = ease(progress, motion.easing);

  // Interpolate base scale, offset and rotation
  let scale = motion.fromScale + (motion.toScale - motion.fromScale) * eased;
  let offsetX = motion.startX + (motion.endX - motion.startX) * eased; // Range -0.5 to 0.5
  let offsetY = motion.startY + (motion.endY - motion.startY) * eased;
  let rotation = motion.rotationStart + (motion.rotationEnd - motion.rotationStart) * eased;

  // Camera Shake
  if (motion.type === 'camera_shake' || clip.shakeIntensity > 0) {
    const intensity = (clip.shakeIntensity || 3) * 0.005;
    const freq = 25;
    const shakeX = Math.sin(progress * Math.PI * freq) * intensity;
    const shakeY = Math.cos(progress * Math.PI * freq * 1.3) * intensity;
    offsetX += shakeX;
    offsetY += shakeY;
  }

  // Face-Aware framing clamp if target exists
  if (clip.focusTarget) {
    const targetX = clip.focusTarget.x - 0.5; // distance from center
    const targetY = clip.focusTarget.y - 0.5;

    // Shift camera slightly toward the face while maintaining safety
    const faceShiftFactor = 0.35 * (scale - 1);
    offsetX += targetX * faceShiftFactor;
    offsetY += targetY * faceShiftFactor;
  }

  // Clamp offset based on scale to prevent black edges
  const maxShiftX = Math.max(0, (scale - 1) * 0.45);
  const maxShiftY = Math.max(0, (scale - 1) * 0.45);
  offsetX = Math.max(-maxShiftX, Math.min(maxShiftX, offsetX));
  offsetY = Math.max(-maxShiftY, Math.min(maxShiftY, offsetY));

  return { scale, offsetX, offsetY, rotation };
}

/**
 * Render a single frame to an HTML5 Canvas context
 */
export function renderFrame(
  ctx: CanvasRenderingContext2D,
  time: number,
  clips: Clip[],
  imagesMap: Map<string, HTMLImageElement>,
  width: number,
  height: number,
  showFaceFrameOverlay = false
) {
  // Clear canvas
  ctx.fillStyle = '#050508';
  ctx.fillRect(0, 0, width, height);

  if (!clips || clips.length === 0) return;

  // Find active clip
  let activeIndex = -1;
  for (let i = 0; i < clips.length; i++) {
    const c = clips[i];
    if (time >= c.start && time < c.start + c.duration) {
      activeIndex = i;
      break;
    }
  }

  // If time exceeds duration, hold last clip frame
  if (activeIndex === -1 && time >= clips[clips.length - 1].start) {
    activeIndex = clips.length - 1;
  }
  if (activeIndex === -1) activeIndex = 0;

  const currentClip = clips[activeIndex];
  const clipProgress = Math.min(1, Math.max(0, (time - currentClip.start) / currentClip.duration));

  // Check if we are in a transition with the next or previous clip
  const nextClip = activeIndex < clips.length - 1 ? clips[activeIndex + 1] : null;
  const inTransitionToNext =
    nextClip &&
    currentClip.transition.type !== 'none' &&
    time >= currentClip.start + currentClip.duration - currentClip.transition.duration;

  // Draw current clip
  drawClipFrame(ctx, currentClip, clipProgress, imagesMap, width, height, 1, showFaceFrameOverlay);

  // Handle Transition overlay if transitioning
  if (inTransitionToNext && nextClip) {
    const transDuration = currentClip.transition.duration;
    const transTimeLeft = currentClip.start + currentClip.duration - time;
    const transProgress = Math.min(1, Math.max(0, 1 - transTimeLeft / transDuration));
    const nextClipProgress = 0; // Starts from 0

    renderTransitionEffect(
      ctx,
      currentClip,
      nextClip,
      transProgress,
      clipProgress,
      nextClipProgress,
      imagesMap,
      width,
      height,
      currentClip.transition.type
    );
  }

  // Global overlay effect for current clip
  if (currentClip.overlayEffect && currentClip.overlayEffect !== 'none') {
    renderOverlayEffect(ctx, currentClip.overlayEffect, clipProgress, time, width, height);
  }

  // Draw Title Overlay if configured
  if (currentClip.titleOverlay && currentClip.titleOverlay.text) {
    drawTitleOverlay(ctx, currentClip.titleOverlay, clipProgress, width, height);
  }
}

/**
 * Draws an individual clip frame onto canvas with motion transforms & color filter
 */
function drawClipFrame(
  ctx: CanvasRenderingContext2D,
  clip: Clip,
  progress: number,
  imagesMap: Map<string, HTMLImageElement>,
  canvasWidth: number,
  canvasHeight: number,
  alpha = 1,
  showFaceFrameOverlay = false
) {
  const img = imagesMap.get(clip.photoId) || imagesMap.get(clip.photoUrl);
  if (!img || !img.complete) {
    // Placeholder rendering while loading image
    ctx.save();
    ctx.fillStyle = '#181820';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);
    ctx.fillStyle = '#818cf8';
    ctx.font = '16px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(clip.photoName || 'Loading photo...', canvasWidth / 2, canvasHeight / 2);
    ctx.restore();
    return;
  }

  const { scale, offsetX, offsetY, rotation } = calculateFaceAwareTransform(
    progress,
    clip,
    canvasWidth,
    canvasHeight,
    img.width,
    img.height
  );

  ctx.save();
  ctx.globalAlpha = alpha;

  // Apply CSS color treatments via Canvas filter string where supported
  applyColorTreatmentFilter(ctx, clip.colorTreatment);

  // Setup transform matrices
  const centerX = canvasWidth / 2;
  const centerY = canvasHeight / 2;

  ctx.translate(centerX, centerY);
  ctx.rotate((rotation * Math.PI) / 180);
  ctx.scale(scale, scale);

  // Calculate object-cover dimensions
  const imgRatio = img.width / img.height;
  const canvasRatio = canvasWidth / canvasHeight;

  let renderW = canvasWidth;
  let renderH = canvasHeight;

  if (imgRatio > canvasRatio) {
    renderW = canvasHeight * imgRatio;
  } else {
    renderH = canvasWidth / imgRatio;
  }

  const drawX = -renderW / 2 + offsetX * renderW;
  const drawY = -renderH / 2 + offsetY * renderH;

  // Draw Image
  ctx.drawImage(img, drawX, drawY, renderW, renderH);

  // Face Safe-Area indicator box (optional developer preview toggle)
  if (showFaceFrameOverlay && clip.focusTarget) {
    const faceX = drawX + clip.focusTarget.x * renderW;
    const faceY = drawY + clip.focusTarget.y * renderH;
    ctx.strokeStyle = '#22c55e';
    ctx.lineWidth = 3 / scale;
    ctx.strokeRect(faceX - 35, faceY - 35, 70, 70);
    ctx.fillStyle = '#22c55e';
    ctx.font = `${12 / scale}px sans-serif`;
    ctx.fillText('FACE LOCK', faceX - 30, faceY - 42);
  }

  ctx.restore();
}

/**
 * Render transition effects between outgoing clip and incoming next clip
 */
function renderTransitionEffect(
  ctx: CanvasRenderingContext2D,
  currentClip: Clip,
  nextClip: Clip,
  progress: number, // 0 to 1 transition progress
  currentClipProgress: number,
  nextClipProgress: number,
  imagesMap: Map<string, HTMLImageElement>,
  width: number,
  height: number,
  transitionType: TransitionType
) {
  switch (transitionType) {
    case 'crossfade': {
      drawClipFrame(ctx, nextClip, nextClipProgress, imagesMap, width, height, progress);
      break;
    }
    case 'zoom': {
      // Zoom blend
      const nextScaleFactor = 0.8 + 0.2 * progress;
      ctx.save();
      ctx.globalAlpha = progress;
      ctx.translate(width / 2, height / 2);
      ctx.scale(nextScaleFactor, nextScaleFactor);
      ctx.translate(-width / 2, -height / 2);
      drawClipFrame(ctx, nextClip, nextClipProgress, imagesMap, width, height, 1);
      ctx.restore();
      break;
    }
    case 'blur': {
      ctx.save();
      ctx.globalAlpha = progress;
      ctx.filter = `blur(${Math.sin(progress * Math.PI) * 15}px)`;
      drawClipFrame(ctx, nextClip, nextClipProgress, imagesMap, width, height, 1);
      ctx.restore();
      break;
    }
    case 'flash': {
      // White flash cut
      drawClipFrame(ctx, nextClip, nextClipProgress, imagesMap, width, height, progress > 0.5 ? 1 : 0);
      const flashAlpha = Math.sin(progress * Math.PI);
      ctx.save();
      ctx.fillStyle = '#ffffff';
      ctx.globalAlpha = flashAlpha * 0.9;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
      break;
    }
    case 'swipe':
    case 'slide': {
      const slideX = (1 - progress) * width;
      ctx.save();
      ctx.translate(slideX, 0);
      drawClipFrame(ctx, nextClip, nextClipProgress, imagesMap, width, height, 1);
      ctx.restore();
      break;
    }
    case 'whip': {
      // Whip pan speed blur
      const whipX = (1 - progress) * width * 1.5;
      ctx.save();
      ctx.translate(-whipX, 0);
      ctx.filter = `blur(${Math.sin(progress * Math.PI) * 20}px)`;
      drawClipFrame(ctx, nextClip, nextClipProgress, imagesMap, width, height, progress);
      ctx.restore();
      break;
    }
    case 'light_leak': {
      drawClipFrame(ctx, nextClip, nextClipProgress, imagesMap, width, height, progress);
      const leakIntensity = Math.sin(progress * Math.PI);
      ctx.save();
      const grad = ctx.createRadialGradient(width * 0.8, height * 0.2, 10, width * 0.5, height * 0.5, width);
      grad.addColorStop(0, `rgba(255, 180, 80, ${leakIntensity * 0.8})`);
      grad.addColorStop(0.5, `rgba(255, 90, 150, ${leakIntensity * 0.5})`);
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
      break;
    }
    case 'glitch': {
      drawClipFrame(ctx, nextClip, nextClipProgress, imagesMap, width, height, progress > 0.5 ? 1 : 0);
      if (progress > 0.2 && progress < 0.8) {
        ctx.save();
        const sliceH = height / 8;
        for (let i = 0; i < 8; i++) {
          if (Math.random() > 0.5) {
            const shift = (Math.random() - 0.5) * 40;
            ctx.drawImage(
              ctx.canvas,
              0,
              i * sliceH,
              width,
              sliceH,
              shift,
              i * sliceH,
              width,
              sliceH
            );
          }
        }
        ctx.restore();
      }
      break;
    }
    case 'card_flip': {
      ctx.save();
      ctx.translate(width / 2, height / 2);
      const rotY = progress * Math.PI;
      ctx.scale(Math.abs(Math.cos(rotY)), 1);
      ctx.translate(-width / 2, -height / 2);

      if (progress < 0.5) {
        drawClipFrame(ctx, currentClip, currentClipProgress, imagesMap, width, height, 1);
      } else {
        drawClipFrame(ctx, nextClip, nextClipProgress, imagesMap, width, height, 1);
      }
      ctx.restore();
      break;
    }
    default: {
      if (progress > 0.5) {
        drawClipFrame(ctx, nextClip, nextClipProgress, imagesMap, width, height, 1);
      }
    }
  }
}

/**
 * Apply CSS color filters to canvas context based on chosen ColorTreatment
 */
function applyColorTreatmentFilter(ctx: CanvasRenderingContext2D, treatment: ColorTreatment) {
  switch (treatment) {
    case 'warm':
      ctx.filter = 'contrast(105%) saturate(120%) sepia(15%) brightness(102%)';
      break;
    case 'cool':
      ctx.filter = 'contrast(110%) saturate(110%) hue-rotate(190deg) brightness(98%)';
      break;
    case 'cinematic':
      ctx.filter = 'contrast(120%) saturate(115%) brightness(95%)';
      break;
    case 'vintage':
      ctx.filter = 'contrast(90%) saturate(85%) sepia(35%) brightness(105%)';
      break;
    case 'vibrant':
      ctx.filter = 'contrast(115%) saturate(150%) brightness(102%)';
      break;
    case 'monochrome':
      ctx.filter = 'grayscale(100%) contrast(125%) brightness(95%)';
      break;
    case 'cyberpunk':
      ctx.filter = 'contrast(130%) saturate(160%) hue-rotate(280deg)';
      break;
    case 'hdr':
      ctx.filter = 'contrast(135%) saturate(125%) brightness(105%)';
      break;
    case 'none':
    default:
      ctx.filter = 'none';
      break;
  }
}

/**
 * Draw special overlay effects (Film grain, vignette, letterbox, light leak glow)
 */
function renderOverlayEffect(
  ctx: CanvasRenderingContext2D,
  effect: OverlayEffect,
  progress: number,
  time: number,
  width: number,
  height: number
) {
  ctx.save();
  switch (effect) {
    case 'vignette': {
      const grad = ctx.createRadialGradient(
        width / 2,
        height / 2,
        width * 0.3,
        width / 2,
        height / 2,
        width * 0.75
      );
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(1, 'rgba(0,0,0,0.65)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
      break;
    }
    case 'letterbox': {
      const barH = height * 0.08;
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, width, barH);
      ctx.fillRect(0, height - barH, width, barH);
      break;
    }
    case 'light_leak': {
      const leakPos = (Math.sin(time * 0.8) + 1) / 2;
      const grad = ctx.createRadialGradient(
        width * leakPos,
        0,
        10,
        width * leakPos,
        height * 0.4,
        width * 0.6
      );
      grad.addColorStop(0, 'rgba(255, 170, 70, 0.25)');
      grad.addColorStop(0.5, 'rgba(255, 100, 150, 0.12)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
      break;
    }
    case 'film_grain': {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.03)';
      for (let i = 0; i < 300; i++) {
        const gx = Math.random() * width;
        const gy = Math.random() * height;
        ctx.fillRect(gx, gy, 1.5, 1.5);
      }
      break;
    }
    default:
      break;
  }
  ctx.restore();
}

/**
 * Draw text title overlay onto video
 */
function drawTitleOverlay(
  ctx: CanvasRenderingContext2D,
  titleOverlay: { text: string; position: 'top' | 'center' | 'bottom' },
  progress: number,
  width: number,
  height: number
) {
  if (!titleOverlay.text) return;
  ctx.save();

  // Fade text in and out smoothly
  let textAlpha = 1;
  if (progress < 0.15) textAlpha = progress / 0.15;
  if (progress > 0.85) textAlpha = (1 - progress) / 0.15;

  ctx.globalAlpha = textAlpha;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = 'rgba(0,0,0,0.8)';
  ctx.shadowBlur = 12;

  const fontSize = Math.max(18, Math.round(width * 0.045));
  ctx.font = `600 ${fontSize}px sans-serif`;

  let posY = height * 0.85; // default bottom
  if (titleOverlay.position === 'top') posY = height * 0.15;
  if (titleOverlay.position === 'center') posY = height * 0.5;

  ctx.fillText(titleOverlay.text.toUpperCase(), width / 2, posY);
  ctx.restore();
}
