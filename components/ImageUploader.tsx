import React, { useCallback, useRef } from 'react';
import { UploadIcon } from './Icons';

interface ImageUploaderProps {
  onImageUpload: (file: File) => void;
  imageUrl: string | null;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageUpload, imageUrl }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && (file.type === 'image/png' || file.type === 'image/jpeg' || file.type === 'image/webp')) {
      onImageUpload(file);
    }
  };

  const onDrop = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    const file = event.dataTransfer.files?.[0];
    if (file && (file.type === 'image/png' || file.type === 'image/jpeg' || file.type === 'image/webp')) {
      onImageUpload(file);
    }
  }, [onImageUpload]);

  const onDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div
      onClick={handleClick}
      onDrop={onDrop}
      onDragOver={onDragOver}
      className="w-full h-64 border-2 border-dashed border-stone-300 dark:border-stone-700 rounded-xl flex justify-center items-center cursor-pointer bg-stone-50/20 dark:bg-stone-900/30 hover:border-amber-400 dark:hover:border-amber-500 hover:bg-stone-50/50 dark:hover:bg-stone-900/50 transition-all duration-300 relative overflow-hidden group shadow-inner"
    >
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        accept="image/png, image/jpeg, image/webp"
      />
      {imageUrl ? (
        <img src={imageUrl} alt="Manuscript preview" className="w-full h-full object-contain" />
      ) : (
        <div className="text-center text-stone-500 dark:text-stone-400 transition-opacity duration-300 group-hover:opacity-100 opacity-80">
          <UploadIcon className="w-12 h-12 mx-auto mb-3 text-stone-400 dark:text-stone-500 transition-all duration-300 group-hover:scale-110 group-hover:text-amber-500" />
          <p className="font-semibold text-base">Click to upload or drag & drop</p>
          <p className="text-sm">PNG, JPG, or WEBP</p>
        </div>
      )}
    </div>
  );
};