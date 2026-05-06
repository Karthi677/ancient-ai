import React from 'react';
import { ExclamationTriangleIcon, XCircleIcon } from './Icons';

export interface AppError {
  title: string;
  message: string;
}

interface ErrorDisplayProps {
  errors: AppError[];
  onDismiss: (index: number) => void;
}

export const ErrorDisplay: React.FC<ErrorDisplayProps> = ({ errors, onDismiss }) => {
  if (errors.length === 0) {
    return null;
  }

  return (
    <div className="space-y-3">
      {errors.map((error, index) => (
        <div
          key={index}
          className="bg-red-100 dark:bg-red-900/30 border border-red-300 dark:border-red-500/50 text-red-800 dark:text-red-300 px-4 py-3 rounded-lg flex items-start gap-4"
          role="alert"
        >
          <ExclamationTriangleIcon className="w-6 h-6 flex-shrink-0 mt-0.5" />
          <div className="flex-grow">
            <h4 className="font-bold">{error.title}</h4>
            <p className="text-sm">{error.message}</p>
          </div>
          <button
            onClick={() => onDismiss(index)}
            className="p-1 -m-1 rounded-full hover:bg-red-200 dark:hover:bg-red-800/50 transition-colors"
            aria-label={`Dismiss error: ${error.title}`}
          >
            <XCircleIcon className="w-5 h-5" />
          </button>
        </div>
      ))}
    </div>
  );
};
