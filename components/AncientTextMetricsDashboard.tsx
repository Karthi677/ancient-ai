import React from 'react';

interface ConfidenceStats {
  high: number;
  medium: number;
  low: number;
  total: number;
}

interface ImageQualityStats {
  resolution: string;
  clarity: string;
  contrast: string;
}

interface OcrStats {
  totalWords: number;
  correctWords: number;
  accuracy: number; // percentage
}

interface LanguageDetectionStats {
  detected: number;
  total: number;
  successRate: number; // percentage
}

interface EnhancementStats {
  enhancedImages: number;
  totalImages: number;
  successRate: number; // percentage
}

interface ProcessingStats {
  avgTime: number; // seconds
  minTime: number;
  maxTime: number;
}

interface AncientTextMetrics {
  confidence: ConfidenceStats;
  imageQuality: ImageQualityStats;
  ocr: OcrStats;
  languageDetection: LanguageDetectionStats;
  enhancement: EnhancementStats;
  processing: ProcessingStats;
}

const sampleMetrics: AncientTextMetrics = {
  confidence: {
    high: 120,
    medium: 45,
    low: 15,
    total: 180,
  },
  imageQuality: {
    resolution: 'High',
    clarity: 'Sharp',
    contrast: 'Good',
  },
  ocr: {
    totalWords: 200,
    correctWords: 185,
    accuracy: 92.5,
  },
  languageDetection: {
    detected: 18,
    total: 20,
    successRate: 90,
  },
  enhancement: {
    enhancedImages: 16,
    totalImages: 20,
    successRate: 80,
  },
  processing: {
    avgTime: 12.3,
    minTime: 8.1,
    maxTime: 18.7,
  },
};

const AncientTextMetricsDashboard: React.FC<{ metrics?: AncientTextMetrics }> = ({ metrics = sampleMetrics }) => {
  return (
    <div className="max-w-3xl mx-auto p-6 bg-gray-50 rounded-lg shadow">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Ancient Text Analysis Metrics Dashboard</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {/* Confidence Score Distribution */}
        <div className="bg-white rounded-lg p-4 border shadow-sm">
          <h3 className="text-lg font-semibold mb-2 text-blue-700">Confidence Score Distribution</h3>
          <ul className="text-gray-700">
            <li>High Confidence: <span className="font-bold text-green-600">{metrics.confidence.high}</span></li>
            <li>Medium Confidence: <span className="font-bold text-yellow-600">{metrics.confidence.medium}</span></li>
            <li>Low Confidence: <span className="font-bold text-red-600">{metrics.confidence.low}</span></li>
            <li>Total Evaluated: <span className="font-bold">{metrics.confidence.total}</span></li>
          </ul>
        </div>
        {/* Image Quality Metrics */}
        <div className="bg-white rounded-lg p-4 border shadow-sm">
          <h3 className="text-lg font-semibold mb-2 text-purple-700">Image Quality</h3>
          <ul className="text-gray-700">
            <li>Resolution: <span className="font-bold">{metrics.imageQuality.resolution}</span></li>
            <li>Clarity: <span className="font-bold">{metrics.imageQuality.clarity}</span></li>
            <li>Contrast: <span className="font-bold">{metrics.imageQuality.contrast}</span></li>
          </ul>
        </div>
        {/* OCR Accuracy */}
        <div className="bg-white rounded-lg p-4 border shadow-sm">
          <h3 className="text-lg font-semibold mb-2 text-indigo-700">OCR Accuracy</h3>
          <ul className="text-gray-700">
            <li>Total Words: <span className="font-bold">{metrics.ocr.totalWords}</span></li>
            <li>Correctly Recognized: <span className="font-bold">{metrics.ocr.correctWords}</span></li>
            <li>Accuracy: <span className="font-bold text-green-700">{metrics.ocr.accuracy}%</span></li>
          </ul>
        </div>
        {/* Language Detection Success Rate */}
        <div className="bg-white rounded-lg p-4 border shadow-sm">
          <h3 className="text-lg font-semibold mb-2 text-pink-700">Language Detection</h3>
          <ul className="text-gray-700">
            <li>Detected Languages: <span className="font-bold">{metrics.languageDetection.detected}</span></li>
            <li>Total Attempts: <span className="font-bold">{metrics.languageDetection.total}</span></li>
            <li>Success Rate: <span className="font-bold text-blue-700">{metrics.languageDetection.successRate}%</span></li>
          </ul>
        </div>
        {/* Enhancement Success Rate */}
        <div className="bg-white rounded-lg p-4 border shadow-sm">
          <h3 className="text-lg font-semibold mb-2 text-amber-700">Enhancement Success</h3>
          <ul className="text-gray-700">
            <li>Enhanced Images: <span className="font-bold">{metrics.enhancement.enhancedImages}</span></li>
            <li>Total Images: <span className="font-bold">{metrics.enhancement.totalImages}</span></li>
            <li>Success Rate: <span className="font-bold text-amber-700">{metrics.enhancement.successRate}%</span></li>
          </ul>
        </div>
        {/* Processing Time */}
        <div className="bg-white rounded-lg p-4 border shadow-sm">
          <h3 className="text-lg font-semibold mb-2 text-gray-700">Processing Time</h3>
          <ul className="text-gray-700">
            <li>Average Time: <span className="font-bold">{metrics.processing.avgTime}s</span></li>
            <li>Min Time: <span className="font-bold">{metrics.processing.minTime}s</span></li>
            <li>Max Time: <span className="font-bold">{metrics.processing.maxTime}s</span></li>
          </ul>
        </div>
      </div>
      <div className="text-sm text-gray-500 text-right">Last updated: {new Date().toLocaleString()}</div>
    </div>
  );
};

export default AncientTextMetricsDashboard;
