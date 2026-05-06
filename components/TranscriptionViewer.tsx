import React, { useRef } from 'react';
export type OcrWord = any;
import { CopyIcon, CheckCircleIcon, TextRecognitionIcon } from './Icons';

interface TranscriptionViewerProps {
  imageUrl: string;
  words: OcrWord[];
  fullText: string;
  hoveredWordIndex: number | null;
  onHoverWord: (index: number | null) => void;
  onCopy: (text: string, id: string) => void;
  isCopied: boolean;
}

export const TranscriptionViewer: React.FC<TranscriptionViewerProps> = ({
  imageUrl,
  words,
  fullText,
  hoveredWordIndex,
  onHoverWord,
  onCopy,
  isCopied,
}) => {
  const imageContainerRef = useRef<HTMLDivElement>(null);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 fade-in">
      <div className="relative border border-stone-200 dark:border-stone-700 rounded-lg p-2 bg-stone-50 dark:bg-stone-900/50">
        <h3 className="text-lg font-semibold text-stone-700 dark:text-stone-200 mb-2 px-2">Image with Detected Words</h3>
        <div ref={imageContainerRef} className="relative">
          <img
            src={imageUrl}
            alt="Manuscript for transcription"
            className="rounded-md w-full h-auto"
          />
          {words.map((word, index) => {
            // Support both formats:
            // Format A (old): word.box = [x1,y1,x2,y2] in percentages
            // Format B (current API): word.x, word.y, word.width, word.height in percentages
            let x1: number, y1: number, boxW: number, boxH: number;
            if (Array.isArray(word.box) && word.box.length === 4) {
              [x1, y1] = word.box;
              boxW = word.box[2] - word.box[0];
              boxH = word.box[3] - word.box[1];
            } else {
              x1 = typeof word.x === 'number' ? word.x : 0;
              y1 = typeof word.y === 'number' ? word.y : 0;
              boxW = typeof word.width === 'number' ? word.width : 8;
              boxH = typeof word.height === 'number' ? word.height : 5;
            }

            const isHovered = index === hoveredWordIndex;
            const style: React.CSSProperties = {
              position: 'absolute',
              left: `${x1}%`,
              top: `${y1}%`,
              width: `${boxW}%`,
              height: `${boxH}%`,
              transition: 'all 0.2s ease-in-out',
              cursor: 'pointer',
              backgroundColor: isHovered ? 'rgba(245,166,35,0.35)' : 'rgba(245,166,35,0.12)',
              border: `1px solid ${isHovered ? 'rgba(245,166,35,0.9)' : 'rgba(245,166,35,0.45)'}`,
              borderRadius: '3px',
              boxShadow: isHovered ? '0 0 8px rgba(245,166,35,0.5)' : 'none',
              zIndex: isHovered ? 20 : 10,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden',
            };
            return (
              <div
                key={index}
                style={style}
                title={`${word.text} (${Math.round((word.confidence ?? 0.5) * 100)}%)`}
              />
            );
          })}
        </div>
      </div>
      <div className="bg-stone-50/50 dark:glass-card rounded-2xl border border-stone-200/80 dark:border-0 shadow-2xl p-6 flex flex-col relative">
        <div className="flex justify-between items-start mb-4">
          <div className="flex items-center gap-3">
            <TextRecognitionIcon className="w-6 h-6 text-amber-500" />
            <h3 className="text-lg font-semibold text-stone-800 dark:text-stone-100">Transcribed Text</h3>
          </div>
          <button
            onClick={() => onCopy(fullText, 'transcribed-text')}
            className="text-stone-400 hover:text-amber-600 dark:hover:text-amber-400 transition-colors duration-200 flex-shrink-0"
            aria-label="Copy Transcribed Text"
          >
            {isCopied ? (
              <CheckCircleIcon className="w-5 h-5 text-green-500" />
            ) : (
              <CopyIcon className="w-5 h-5" />
            )}
          </button>
        </div>
        <div className="text-base leading-relaxed flex-grow max-h-[60vh] overflow-y-auto bg-stone-50 dark:bg-stone-900/50 p-3 rounded-md">
          {words.map((word, index) => {
            const isHovered = index === hoveredWordIndex;
            return (
              <span
                key={index}
                onMouseEnter={() => onHoverWord(index)}
                onMouseLeave={() => onHoverWord(null)}
                className={`cursor-default transition-colors duration-200 rounded px-0.5 ${isHovered ? 'bg-amber-300 dark:bg-amber-700' : ''}`}
              >
                {word.text}{' '}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
};