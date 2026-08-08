import React, { useRef, useState } from 'react';
import {
  Upload,
  Image as ImageIcon,
  Trash2,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Eye,
  Plus,
  RefreshCw,
  Sliders,
  Maximize2,
} from 'lucide-react';
import { PhotoAsset } from '../types';
import { analyzePhotoImage } from '../utils/faceDetector';
import { SAMPLE_PHOTO_PACKS } from '../data/sampleAssets';

interface PhotoUploaderProps {
  photos: PhotoAsset[];
  onAddPhotos: (newPhotos: PhotoAsset[]) => void;
  onRemovePhoto: (id: string) => void;
  onOpenAnalysisModal: () => void;
  onLoadSamplePack: (index: number) => void;
  isAnalyzing?: boolean;
}

export const PhotoUploader: React.FC<PhotoUploaderProps> = ({
  photos,
  onAddPhotos,
  onRemovePhoto,
  onOpenAnalysisModal,
  onLoadSamplePack,
  isAnalyzing = false,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);

  const handleFileChange = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    setUploadProgress(10);
    const analyzedList: PhotoAsset[] = [];
    const total = files.length;

    for (let i = 0; i < total; i++) {
      const file = files[i];
      if (!file.type.startsWith('image/')) continue;

      const id = `photo_${Date.now()}_${i}`;
      const asset = await analyzePhotoImage(file, id);
      analyzedList.push(asset);

      setUploadProgress(Math.round(((i + 1) / total) * 100));
    }

    setUploadProgress(null);
    onAddPhotos(analyzedList);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleFileChange(e.dataTransfer.files);
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Upload Drop Zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-all ${
          isDragging
            ? 'border-indigo-500 bg-indigo-500/10'
            : 'border-[#262636] bg-[#0c0c12] hover:border-indigo-500/50 hover:bg-[#101018]'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,image/jpg"
          onChange={(e) => handleFileChange(e.target.files)}
          className="hidden"
        />

        <div className="w-10 h-10 rounded-xl bg-indigo-600/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center mx-auto mb-2">
          <Upload className="w-5 h-5" />
        </div>

        <h4 className="text-xs font-bold text-neutral-200">
          Upload Photos <span className="text-neutral-400 font-normal">(Drag & Drop or Click)</span>
        </h4>
        <p className="text-[11px] text-neutral-500 mt-0.5">JPG, PNG, WebP supported</p>

        {uploadProgress !== null && (
          <div className="mt-3 w-full bg-[#1c1c28] h-1.5 rounded-full overflow-hidden">
            <div
              style={{ width: `${uploadProgress}%` }}
              className="bg-indigo-500 h-full transition-all duration-300"
            />
          </div>
        )}
      </div>

      {/* Quick Sample Photo Pack Selectors */}
      <div className="bg-[#0e0e14] border border-[#1f1f2c] rounded-xl p-3">
        <span className="text-[11px] font-semibold text-neutral-400 flex items-center gap-1.5 mb-2">
          <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
          Need test images? Try stock sample packs:
        </span>
        <div className="flex flex-col gap-1.5">
          {SAMPLE_PHOTO_PACKS.map((pack, idx) => (
            <button
              key={pack.name}
              onClick={() => onLoadSamplePack(idx)}
              className="px-2.5 py-1.5 rounded-lg bg-[#14141d] hover:bg-[#1e1e2b] text-xs font-medium text-neutral-300 border border-[#232332] flex items-center justify-between transition-colors cursor-pointer text-left"
            >
              <span className="font-semibold text-indigo-300">{pack.name}</span>
              <span className="text-[10px] text-neutral-500">({pack.photos.length} photos)</span>
            </button>
          ))}
        </div>
      </div>

      {/* Photos Thumbnail Grid */}
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-neutral-300 uppercase tracking-wider">
          Uploaded Photos ({photos.length})
        </span>

        {photos.length > 0 && (
          <button
            onClick={onOpenAnalysisModal}
            className="text-[11px] font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            AI Computer Vision Details
          </button>
        )}
      </div>

      {photos.length === 0 ? (
        <div className="p-6 text-center text-xs text-neutral-500 bg-[#0d0d12] border border-[#1b1b26] rounded-xl">
          No photos uploaded yet. Upload your photos above to generate a motion timeline.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2.5 max-h-72 overflow-y-auto pr-1 custom-scrollbar">
          {photos.map((photo, idx) => (
            <div
              key={photo.id}
              className="group relative bg-[#0f0f16] border border-[#20202e] rounded-lg overflow-hidden flex flex-col p-1.5 hover:border-indigo-500/40 transition-colors"
            >
              <div className="h-24 w-full relative rounded overflow-hidden bg-black">
                <img
                  src={photo.url}
                  alt={photo.name}
                  className="w-full h-full object-cover"
                />

                <button
                  onClick={() => onRemovePhoto(photo.id)}
                  className="absolute top-1 right-1 p-1 rounded bg-black/70 text-red-400 hover:bg-red-600 hover:text-white transition-colors cursor-pointer opacity-0 group-hover:opacity-100"
                  title="Remove Photo"
                >
                  <Trash2 className="w-3 h-3" />
                </button>

                {/* Face count badge */}
                {photo.faceCount > 0 && (
                  <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-emerald-500/90 text-white text-[9px] font-bold flex items-center gap-1 shadow">
                    <CheckCircle2 className="w-2.5 h-2.5" />
                    Face Lock
                  </span>
                )}
              </div>

              <div className="mt-1.5 flex items-center justify-between text-[10px] text-neutral-400">
                <span className="truncate max-w-[100px] font-medium text-neutral-300">
                  #{idx + 1} {photo.name}
                </span>
                <span className="font-mono text-neutral-500 uppercase">{photo.orientation}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
