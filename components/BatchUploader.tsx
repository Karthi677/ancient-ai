import React, { useCallback, useRef, useState } from 'react';
import { UploadIcon, TrashIcon, CheckCircleIcon } from './Icons';

interface BatchFile {
  id: string;
  file: File;
  preview: string;
  status: 'pending' | 'processing' | 'completed' | 'error';
  progress?: number;
  error?: string;
}

interface BatchUploaderProps {
  onFilesSelected: (files: File[]) => void;
  maxFiles?: number;
}

export const BatchUploader: React.FC<BatchUploaderProps> = ({ onFilesSelected, maxFiles = 10 }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [batchFiles, setBatchFiles] = useState<BatchFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []) as File[];
    addFiles(files);
  };

  const addFiles = (files: File[]) => {
    const validFiles = files.filter(
      file => (file.type === 'image/png' || file.type === 'image/jpeg' || file.type === 'image/webp')
    );

    if (batchFiles.length + validFiles.length > maxFiles) {
      alert(`Maximum ${maxFiles} files allowed`);
      return;
    }

    const newBatchFiles: BatchFile[] = validFiles.map(file => ({
      id: `${Date.now()}-${Math.random()}`,
      file,
      preview: URL.createObjectURL(file),
      status: 'pending'
    }));

    setBatchFiles(prev => [...prev, ...newBatchFiles]);
    onFilesSelected(validFiles);
  };

  const onDrop = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);
    
    const files = Array.from(event.dataTransfer.files) as File[];
    addFiles(files);
  }, [batchFiles.length, maxFiles]);

  const onDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(true);
  };

  const onDragLeave = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const removeFile = (id: string) => {
    setBatchFiles(prev => {
      const file = prev.find(f => f.id === id);
      if (file) {
        URL.revokeObjectURL(file.preview);
      }
      return prev.filter(f => f.id !== id);
    });
  };

  const clearAll = () => {
    batchFiles.forEach(file => URL.revokeObjectURL(file.preview));
    setBatchFiles([]);
  };

  const getStatusIcon = (status: BatchFile['status']) => {
    switch (status) {
      case 'completed':
        return <CheckCircleIcon className="w-5 h-5 text-green-500" />;
      case 'error':
        return <span className="text-red-500 text-xl">⚠️</span>;
      case 'processing':
        return <div className="w-5 h-5 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" />;
      default:
        return <span className="text-stone-400 text-xl">⏳</span>;
    }
  };

  return (
    <div className="space-y-4">
      <div
        onClick={handleClick}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        className={`w-full min-h-48 border-2 border-dashed rounded-xl flex flex-col justify-center items-center cursor-pointer transition-all duration-300 relative overflow-hidden group shadow-inner
          ${isDragging 
            ? 'border-amber-500 bg-amber-50/50 dark:bg-amber-900/20 scale-[1.02]' 
            : 'border-stone-300 dark:border-stone-700 bg-stone-50/20 dark:bg-stone-900/30 hover:border-amber-400 dark:hover:border-amber-500 hover:bg-stone-50/50 dark:hover:bg-stone-900/50'
          }`}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          className="hidden"
          accept="image/png, image/jpeg, image/webp"
          multiple
        />
        
        <div className="text-center p-6 space-y-3">
          <div className="flex justify-center">
            <div className="p-4 bg-amber-100 dark:bg-amber-900/40 rounded-full group-hover:scale-110 transition-transform">
              <UploadIcon className="w-8 h-8 text-amber-600 dark:text-amber-400" />
            </div>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-stone-800 dark:text-stone-100">
              {batchFiles.length === 0 ? 'Upload Multiple Manuscripts' : 'Add More Files'}
            </h3>
            <p className="text-sm text-stone-500 dark:text-stone-400 mt-1">
              Drag and drop files here, or click to browse
            </p>
            <p className="text-xs text-stone-400 dark:text-stone-500 mt-2">
              PNG, JPG, WEBP • Max {maxFiles} files • {batchFiles.length}/{maxFiles} uploaded
            </p>
          </div>
        </div>
      </div>

      {batchFiles.length > 0 && (
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <h4 className="text-lg font-semibold text-stone-800 dark:text-stone-100">
              Uploaded Files ({batchFiles.length})
            </h4>
            <button
              onClick={clearAll}
              className="text-sm text-red-600 dark:text-red-400 hover:underline flex items-center gap-1"
            >
              <TrashIcon className="w-4 h-4" />
              Clear All
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {batchFiles.map(batchFile => (
              <div
                key={batchFile.id}
                className="relative bg-white dark:bg-stone-800 rounded-lg border border-stone-200 dark:border-stone-700 overflow-hidden hover:shadow-lg transition-shadow"
              >
                <div className="aspect-video relative">
                  <img
                    src={batchFile.preview}
                    alt={batchFile.file.name}
                    className="w-full h-full object-cover"
                  />
                  {batchFile.status === 'processing' && batchFile.progress !== undefined && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                      <div className="text-white text-center">
                        <div className="text-2xl font-bold">{batchFile.progress}%</div>
                        <div className="text-xs">Processing...</div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="p-3 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-stone-800 dark:text-stone-100 truncate">
                        {batchFile.file.name}
                      </p>
                      <p className="text-xs text-stone-500 dark:text-stone-400">
                        {(batchFile.file.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                    <div className="flex-shrink-0 flex items-center gap-2">
                      {getStatusIcon(batchFile.status)}
                      <button
                        onClick={() => removeFile(batchFile.id)}
                        className="text-stone-400 hover:text-red-500 transition-colors"
                        aria-label="Remove file"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {batchFile.error && (
                    <p className="text-xs text-red-600 dark:text-red-400">
                      {batchFile.error}
                    </p>
                  )}

                  {batchFile.status === 'pending' && (
                    <div className="text-xs text-stone-500 dark:text-stone-400">
                      Ready to process
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
