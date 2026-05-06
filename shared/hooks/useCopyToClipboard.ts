import { useState, useCallback } from 'react';

export interface UseCopyToClipboardReturn {
  copiedStates: Record<string, boolean>;
  copyToClipboard: (text: string | null, id: string) => void;
  resetCopied: (id: string) => void;
  resetAll: () => void;
}

/**
 * Custom hook for managing copy-to-clipboard functionality
 * Tracks which items have been copied with a timeout reset
 * 
 * @param timeout - How long to show "copied" state (default: 2000ms)
 */
export const useCopyToClipboard = (timeout: number = 2000): UseCopyToClipboardReturn => {
  const [copiedStates, setCopiedStates] = useState<Record<string, boolean>>({});

  const copyToClipboard = useCallback((text: string | null, id: string) => {
    if (!text) return;
    
    // Remove brackets from text (specific to manuscript restoration)
    const cleanedText = text.replace(/\[|\]/g, '');
    
    // Copy to clipboard
    navigator.clipboard.writeText(cleanedText).then(() => {
      // Set copied state
      setCopiedStates((prev) => ({ ...prev, [id]: true }));
      
      // Reset after timeout
      setTimeout(() => {
        setCopiedStates((prev) => ({ ...prev, [id]: false }));
      }, timeout);
    }).catch((err) => {
      console.error('Failed to copy text:', err);
    });
  }, [timeout]);

  const resetCopied = useCallback((id: string) => {
    setCopiedStates((prev) => ({ ...prev, [id]: false }));
  }, []);

  const resetAll = useCallback(() => {
    setCopiedStates({});
  }, []);

  return {
    copiedStates,
    copyToClipboard,
    resetCopied,
    resetAll,
  };
};
