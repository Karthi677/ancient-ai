import React from 'react';
import { useManuscript } from '../contexts/ManuscriptContext';
import { ImageUploader } from '../components/ImageUploader';
import AncientTextMetricsDashboard from '../components/AncientTextMetricsDashboard';
import { ErrorDisplay } from '../components/ErrorDisplay';
import { Spinner } from '../components/Spinner';
import { ImageComparator } from '../components/ImageComparator';

export const ManuscriptAnalysisPage: React.FC = () => {
  const {
    state,
    actions
  } = useManuscript();

  const {
    imageFile,
    imageUrl,
    restoredImageUrl,
    preAnalysisResult,
    preAnalysisError,
    isPreAnalyzing,
    isAnalyzing,
    isRestoring,
    analysisResult,
    analysisError,
    restorationError,
    preEnhanceAnalysis,
    preSuperResolveAnalysis,
    analysisLoadingMessage,
    detectedLanguage,
    estimatedDate,
    predictedRegions,
    epigraphicAnalysis,
    showFullAnalysis,
    hoveredLineIndex,
    hoveredCharIndex,
    copiedLines,
    copiedChars,
    copiedFullTranscription
  } = state;

  const handleImageUpload = (file: File) => {
    actions.uploadImage(file);
  };

  const handlePreAnalyze = async () => {
    if (!imageFile) return;
    await actions.performPreAnalysis(imageFile, preEnhanceAnalysis, preSuperResolveAnalysis);
  };

  const handleAnalyze = async () => {
    if (!imageFile) return;
    await actions.performComprehensiveAnalysis(imageFile, preEnhanceAnalysis, preSuperResolveAnalysis);
  };

  const handleRestore = async () => {
    if (!imageFile) return;
    await actions.performRestoration(imageFile);
  };

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <ImageUploader
          onImageUpload={handleImageUpload}
          imageUrl={imageUrl}
          onReset={() => actions.resetImage()}
        />
      </div>

      {imageUrl && !isPreAnalyzing && !preAnalysisResult && !preAnalysisError && (
        <div className="flex flex-wrap gap-3 mb-4">
          <label className="flex items-center gap-2 px-3 py-2 bg-gray-50 rounded-lg border border-gray-300 cursor-pointer hover:bg-gray-100">
            <input
              type="checkbox"
              checked={preEnhanceAnalysis}
              onChange={(e) => actions.setPreEnhanceAnalysis(e.target.checked)}
              className="w-4 h-4 text-blue-600 rounded"
            />
            <span className="text-sm text-gray-700">Pre-enhance image</span>
          </label>
          <label className="flex items-center gap-2 px-3 py-2 bg-gray-50 rounded-lg border border-gray-300 cursor-pointer hover:bg-gray-100">
            <input
              type="checkbox"
              checked={preSuperResolveAnalysis}
              onChange={(e) => actions.setPreSuperResolveAnalysis(e.target.checked)}
              className="w-4 h-4 text-blue-600 rounded"
            />
            <span className="text-sm text-gray-700">Pre-super-resolve image</span>
          </label>
          <button
            onClick={handlePreAnalyze}
            disabled={!imageFile || isPreAnalyzing}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            {isPreAnalyzing ? 'Analyzing...' : 'Quick Pre-Analysis'}
          </button>
          <button
            onClick={handleAnalyze}
            disabled={!imageFile || isAnalyzing}
            className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            {isAnalyzing ? 'Analyzing...' : 'Comprehensive Analysis'}
          </button>
          <button
            onClick={handleRestore}
            disabled={!imageFile || isRestoring}
            className="px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            {isRestoring ? 'Restoring...' : 'Restore Image'}
          </button>
        </div>
      )}

      {isPreAnalyzing && (
        <div className="flex items-center gap-3 p-4 bg-blue-50 rounded-lg">
          <Spinner />
          <span className="text-blue-700">
            {analysisLoadingMessage || 'Performing pre-analysis...'}
          </span>
        </div>
      )}

      {isAnalyzing && (
        <div className="flex items-center gap-3 p-4 bg-green-50 rounded-lg">
          <Spinner />
          <span className="text-green-700">
            {analysisLoadingMessage || 'Performing comprehensive analysis...'}
          </span>
        </div>
      )}

      {isRestoring && (
        <div className="flex items-center gap-3 p-4 bg-purple-50 rounded-lg">
          <Spinner />
          <span className="text-purple-700">Restoring manuscript image...</span>
        </div>
      )}

      {preAnalysisError && <ErrorDisplay error={preAnalysisError} />}
      {analysisError && <ErrorDisplay error={analysisError} />}
      {restorationError && <ErrorDisplay error={restorationError} />}

      {preAnalysisResult && (
        <div className="bg-white rounded-lg shadow p-6 space-y-4">
          <h3 className="text-xl font-semibold text-gray-800">Pre-Analysis Results</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-blue-50 rounded-lg">
              <div className="text-sm text-gray-600 mb-1">Detected Language</div>
              <div className="text-lg font-medium text-gray-800">
                {preAnalysisResult.detectedLanguage || 'Unknown'}
              </div>
            </div>
            
            <div className="p-4 bg-green-50 rounded-lg">
              <div className="text-sm text-gray-600 mb-1">Estimated Date</div>
              <div className="text-lg font-medium text-gray-800">
                {preAnalysisResult.estimatedDate || 'Unknown'}
              </div>
            </div>
          </div>

          {preAnalysisResult.detectedScript && (
            <div className="p-4 bg-purple-50 rounded-lg">
              <div className="text-sm text-gray-600 mb-1">Detected Script</div>
              <div className="text-lg font-medium text-gray-800">
                {preAnalysisResult.detectedScript}
              </div>
            </div>
          )}

          {preAnalysisResult.keyInsights && preAnalysisResult.keyInsights.length > 0 && (
            <div className="p-4 bg-yellow-50 rounded-lg">
              <div className="text-sm text-gray-600 mb-2">Key Insights</div>
              <ul className="list-disc list-inside space-y-1">
                {preAnalysisResult.keyInsights.map((insight, idx) => (
                  <li key={idx} className="text-gray-700">{insight}</li>
                ))}
              </ul>
            </div>
          )}

          <button
            onClick={handleAnalyze}
            disabled={isAnalyzing}
            className="w-full px-4 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:bg-gray-300 disabled:cursor-not-allowed font-medium"
          >
            {isAnalyzing ? 'Analyzing...' : 'Proceed to Comprehensive Analysis'}
          </button>
        </div>
      )}

      {analysisResult && (
        <AncientTextMetricsDashboard
          detectedLanguage={detectedLanguage}
          estimatedDate={estimatedDate}
          predictedRegions={predictedRegions}
          epigraphicAnalysis={epigraphicAnalysis}
          showFullAnalysis={showFullAnalysis}
          setShowFullAnalysis={actions.setShowFullAnalysis}
          hoveredLineIndex={hoveredLineIndex}
          setHoveredLineIndex={actions.setHoveredLineIndex}
          hoveredCharIndex={hoveredCharIndex}
          setHoveredCharIndex={actions.setHoveredCharIndex}
          copiedLines={copiedLines}
          copiedChars={copiedChars}
          copiedFullTranscription={copiedFullTranscription}
          copyLineToClipboard={actions.copyLineToClipboard}
          copyCharToClipboard={actions.copyCharToClipboard}
          copyFullTranscription={actions.copyFullTranscription}
        />
      )}

      {restoredImageUrl && imageUrl && (
        <div className="mt-6">
          <ImageComparator
            beforeImage={imageUrl}
            afterImage={restoredImageUrl}
            beforeLabel="Original"
            afterLabel="Restored"
          />
        </div>
      )}
    </div>
  );
};
