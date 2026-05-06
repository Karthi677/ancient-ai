import { useState, useCallback, useEffect } from 'react';
import { AppError } from '../../components/ErrorDisplay';

export interface UseImageUploadReturn {
  file: File | null;
  url: string | null;
  isLoading: boolean;
  error: AppError | null;
  setFile: (file: File | null) => void;
  setUrl: (url: string | null) => void;
  setIsLoading: (loading: boolean) => void;
  setError: (error: AppError | null) => void;
  handleUpload: (file: File) => void;
  reset: () => void;
}

/**
 * Custom hook for managing image uploads with automatic cleanup
 * Prevents memory leaks by revoking object URLs
 */
export const useImageUpload = (): UseImageUploadReturn => {
  const [file, setFile] = useState<File | null>(null);
  const [url, setUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<AppError | null>(null);

  const handleUpload = useCallback((newFile: File) => {
    // Revoke old URL if exists
    if (url) {
      URL.revokeObjectURL(url);
    }
    
    setFile(newFile);
    const newUrl = URL.createObjectURL(newFile);
    setUrl(newUrl);
    setError(null);
  }, [url]);

  const reset = useCallback(() => {
    // Cleanup URL before reset
    if (url) {
      URL.revokeObjectURL(url);
    }
    setFile(null);
    setUrl(null);
    setError(null);
    setIsLoading(false);
  }, [url]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (url) {
        URL.revokeObjectURL(url);
      }
    };
  }, [url]);

  return {
    file,
    url,
    isLoading,
    error,
    setFile,
    setUrl,
    setIsLoading,
    setError,
    handleUpload,
    reset,
  };
};
