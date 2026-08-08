import { AudioAsset } from '../types';

/**
 * Analyzes audio array buffer using Web Audio API to detect BPM and beat timestamps.
 */
export async function analyzeAudioFile(
  file: File | Blob,
  id: string,
  name: string
): Promise<AudioAsset> {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const audioCtx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    const audioBuffer = await audioCtx.decodeAudioData(arrayBuffer);

    const duration = audioBuffer.duration;
    const channelData = audioBuffer.getChannelData(0);
    const sampleRate = audioBuffer.sampleRate;

    // Extract peaks for visual waveform
    const peakCount = 100;
    const step = Math.floor(channelData.length / peakCount);
    const peaks: number[] = [];
    for (let i = 0; i < peakCount; i++) {
      let max = 0;
      for (let j = 0; j < step; j++) {
        const val = Math.abs(channelData[i * step + j] || 0);
        if (val > max) max = val;
      }
      peaks.push(max);
    }

    // Detect Beats and BPM using energy peak detection
    const frameSize = Math.floor(sampleRate * 0.05); // 50ms frames
    const frameCount = Math.floor(channelData.length / frameSize);
    const energyProfile: number[] = [];

    for (let f = 0; f < frameCount; f++) {
      let sum = 0;
      for (let i = 0; i < frameSize; i++) {
        const sample = channelData[f * frameSize + i];
        sum += sample * sample;
      }
      energyProfile.push(Math.sqrt(sum / frameSize));
    }

    // Normalize energy
    const maxEnergy = Math.max(...energyProfile, 0.001);
    const normalizedEnergy = energyProfile.map((e) => e / maxEnergy);

    // Peak thresholding for beat detection
    const beats: number[] = [];
    const minBeatInterval = 0.35; // max ~170 BPM
    let lastBeatTime = -minBeatInterval;

    for (let f = 2; f < normalizedEnergy.length - 2; f++) {
      const currentTime = f * 0.05;
      const energy = normalizedEnergy[f];
      const prevEnergy = normalizedEnergy[f - 1];
      const nextEnergy = normalizedEnergy[f + 1];

      // Local peak check
      if (
        energy > 0.45 &&
        energy > prevEnergy &&
        energy >= nextEnergy &&
        currentTime - lastBeatTime >= minBeatInterval
      ) {
        beats.push(Math.round(currentTime * 100) / 100);
        lastBeatTime = currentTime;
      }
    }

    // Estimate BPM from average beat interval
    let bpm = 120;
    if (beats.length > 2) {
      const intervals: number[] = [];
      for (let i = 1; i < beats.length; i++) {
        intervals.push(beats[i] - beats[i - 1]);
      }
      const avgInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length;
      if (avgInterval > 0) {
        bpm = Math.round(60 / avgInterval);
      }
    }

    // Clamp BPM to reasonable range
    if (bpm < 60) bpm = bpm * 2;
    if (bpm > 180) bpm = Math.round(bpm / 2);

    const objectUrl = URL.createObjectURL(file);

    return {
      id,
      name,
      url: objectUrl,
      duration: Math.round(duration * 100) / 100,
      bpm,
      beats,
      energyProfile: normalizedEnergy,
      peaks,
      style: bpm > 125 ? 'Energetic' : 'Cinematic Calm',
    };
  } catch (err) {
    console.warn('Audio decoding fallback:', err);
    // Return fallback audio asset if Web Audio decode fails
    const objectUrl = URL.createObjectURL(file);
    return createSyntheticAudioAsset(id, name, objectUrl, 20);
  }
}

/**
 * Creates synthetic audio asset structure for royalty free preset tracks
 */
export function createSyntheticAudioAsset(
  id: string,
  name: string,
  url: string,
  duration = 20,
  bpm = 120,
  isSample = true
): AudioAsset {
  const beats: number[] = [];
  const beatInterval = 60 / bpm;
  for (let t = 0; t < duration; t += beatInterval) {
    beats.push(Math.round(t * 100) / 100);
  }

  const peaks: number[] = [];
  const energyProfile: number[] = [];
  const totalSamples = 100;
  for (let i = 0; i < totalSamples; i++) {
    const val = 0.3 + 0.6 * Math.sin((i / totalSamples) * Math.PI) * Math.abs(Math.sin(i * 0.4));
    peaks.push(val);
    energyProfile.push(val);
  }

  return {
    id,
    name,
    url,
    duration,
    bpm,
    beats,
    energyProfile,
    peaks,
    style: 'Cinematic Beat',
    isSample,
  };
}
