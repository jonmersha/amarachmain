import React, { useState, useCallback } from 'react';
import Cropper from 'react-easy-crop';
import { X, ZoomIn, ZoomOut, RotateCw, Sun, Contrast } from 'lucide-react';
import getCroppedImg from '../lib/cropImage';

interface ImageCropperModalProps {
  isOpen: boolean;
  onClose: () => void;
  imageFile: File | null;
  onCropComplete: (croppedFile: File) => void;
  aspectRatio?: number; // Optional enforced aspect ratio
}

export const ImageCropperModal: React.FC<ImageCropperModalProps> = ({
  isOpen,
  onClose,
  imageFile,
  onCropComplete,
  aspectRatio,
}) => {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Generate a URL for the selected file to display in the cropper
  const imageSrc = React.useMemo(() => {
    if (imageFile) {
      return URL.createObjectURL(imageFile);
    }
    return '';
  }, [imageFile]);

  const handleCropComplete = useCallback((croppedArea: any, croppedAreaPixels: any) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);

  const handleSave = async () => {
    if (!imageSrc || !croppedAreaPixels || !imageFile) return;

    setIsProcessing(true);
    try {
      const croppedFile = await getCroppedImg(
        imageSrc, 
        croppedAreaPixels, 
        rotation, 
        { horizontal: false, vertical: false },
        { brightness, contrast }
      );
      if (croppedFile) {
        // Rename the file back to original
        const finalFile = new File([croppedFile], imageFile.name, {
          type: imageFile.type || 'image/jpeg',
          lastModified: Date.now(),
        });
        onCropComplete(finalFile);
      }
    } catch (e) {
      console.error('Failed to crop image', e);
    } finally {
      setIsProcessing(false);
      onClose();
    }
  };

  if (!isOpen || !imageFile) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl overflow-hidden flex flex-col h-[80vh] max-h-[800px]">
        
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-200">
          <h3 className="text-lg font-bold text-slate-800">Crop \u0026 Rotate Image</h3>
          <button onClick={onClose} className="p-1 text-slate-500 hover:text-slate-800 rounded-full hover:bg-slate-100 transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Cropper Area */}
        <div className="relative flex-1 bg-slate-900 w-full">
            <Cropper
              image={imageSrc}
              crop={crop}
              zoom={zoom}
              rotation={rotation}
              aspect={aspectRatio}
              onCropChange={setCrop}
              onCropComplete={handleCropComplete}
              onZoomChange={setZoom}
              onRotationChange={setRotation}
              objectFit="contain"
              style={{
                containerStyle: { background: '#f8fafc' },
                mediaStyle: { filter: `brightness(${brightness}%) contrast(${contrast}%)` }
              }}
            />
        </div>
        <div className="p-6 bg-slate-50 flex flex-col gap-4 border-t border-slate-200">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Zoom Control */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-slate-700 flex justify-between">
                <span>Zoom</span>
                <span className="text-slate-500">{zoom.toFixed(1)}x</span>
              </label>
              <div className="flex items-center gap-3">
                <ZoomOut size={18} className="text-slate-400" />
                <input
                  type="range"
                  value={zoom}
                  min={1}
                  max={3}
                  step={0.1}
                  aria-labelledby="Zoom"
                  onChange={(e) => setZoom(Number(e.target.value))}
                  className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
                <ZoomIn size={18} className="text-slate-400" />
              </div>
            </div>

            {/* Rotation Control */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-slate-700 flex justify-between">
                <span>Rotation</span>
                <span className="text-slate-500">{rotation}°</span>
              </label>
              <div className="flex items-center gap-3">
                <RotateCw size={18} className="text-slate-400" />
                <input
                  type="range"
                  value={rotation}
                  min={0}
                  max={360}
                  step={1}
                  aria-labelledby="Rotation"
                  onChange={(e) => setRotation(Number(e.target.value))}
                  className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
              </div>
            </div>

            {/* Brightness Control */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-slate-700 flex justify-between">
                <span>Brightness</span>
                <span className="text-slate-500">{brightness}%</span>
              </label>
              <div className="flex items-center gap-3">
                <Sun size={18} className="text-slate-400" />
                <input
                  type="range"
                  value={brightness}
                  min={50}
                  max={150}
                  step={1}
                  aria-labelledby="Brightness"
                  onChange={(e) => setBrightness(Number(e.target.value))}
                  className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
              </div>
            </div>

            {/* Contrast Control */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-slate-700 flex justify-between">
                <span>Contrast</span>
                <span className="text-slate-500">{contrast}%</span>
              </label>
              <div className="flex items-center gap-3">
                <Contrast size={18} className="text-slate-400" />
                <input
                  type="range"
                  value={contrast}
                  min={50}
                  max={150}
                  step={1}
                  aria-labelledby="Contrast"
                  onChange={(e) => setContrast(Number(e.target.value))}
                  className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 mt-2">
            <button
              onClick={onClose}
              className="px-4 py-2 font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={isProcessing}
              className="px-6 py-2 font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {isProcessing ? 'Processing...' : 'Crop \u0026 Save'}
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};
