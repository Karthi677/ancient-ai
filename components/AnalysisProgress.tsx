import React from 'react';
import { motion } from 'framer-motion';

const ANALYSIS_STEPS = [
  { id: 1, label: "Examining image quality",        percent: 15 },
  { id: 2, label: "Identifying script family",       percent: 35 },
  { id: 3, label: "Running enhancement",             percent: 45 },
  { id: 4, label: "Transcribing characters",         percent: 65 },
  { id: 5, label: "Building translation",            percent: 80 },
  { id: 6, label: "Dating and provenance analysis",  percent: 90 },
  { id: 7, label: "Generating scribe profile",       percent: 100 },
];

export interface AnalysisProgressProps {
  currentStep: number; // 0 to 100
  currentLabel: string;
  isComplete: boolean;
}

export const AnalysisProgress: React.FC<AnalysisProgressProps> = ({ currentStep, currentLabel, isComplete }) => {
  return (
    <div className="analysis-progress-overlay">
      <motion.div 
        className="analysis-progress-card"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
      >
        <div className="ap-header">
          <div className="ap-title">Manuscript Processing</div>
          <div className="ap-percent">{currentStep}%</div>
        </div>
        
        <div className="ap-progress-bar-bg">
          <motion.div 
            className="ap-progress-bar-fill"
            initial={{ width: 0 }}
            animate={{ width: `${currentStep}%` }}
            transition={{ type: 'spring', bounce: 0, duration: 0.5 }}
          />
        </div>

        <div className="ap-current-label">
          <motion.span
            key={currentLabel}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {currentLabel}
          </motion.span>
        </div>

        <div className="ap-steps-list">
          {ANALYSIS_STEPS.map((step, i) => {
            const isDone = currentStep >= step.percent && !isComplete;
            const isActive = currentStep < step.percent && (i === 0 || currentStep >= ANALYSIS_STEPS[i-1].percent);
            
            return (
              <motion.div
                key={step.id}
                className={`ap-step ${isComplete || currentStep >= step.percent ? 'done' : isActive ? 'active' : 'pending'}`}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <div className="ap-step-indicator">
                  {isComplete || currentStep >= step.percent ? (
                    <span className="ap-check">✓</span>
                  ) : isActive ? (
                    <div className="ap-spinner" />
                  ) : (
                    <span className="ap-number">{step.id}</span>
                  )}
                </div>
                <span className="ap-step-label">{step.label}</span>
                {(isComplete || currentStep >= step.percent) && (
                  <span className="ap-done-badge">done</span>
                )}
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      <style>{`
        .analysis-progress-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.85);
          backdrop-filter: blur(8px);
          z-index: 1000;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
        }
        .analysis-progress-card {
          width: 100%;
          max-width: 440px;
          background: #111113;
          border: 1px solid rgba(245, 166, 35, 0.2);
          border-radius: 16px;
          padding: 24px;
          box-shadow: 0 24px 48px rgba(0,0,0,0.5);
        }
        .ap-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }
        .ap-title {
          font-family: var(--font-display);
          font-size: 18px;
          font-weight: 700;
          color: #F0EDE8;
        }
        .ap-percent {
          font-family: 'JetBrains Mono', monospace;
          font-weight: 700;
          color: #F5A623;
        }
        .ap-progress-bar-bg {
          height: 6px;
          background: rgba(255,255,255,0.05);
          border-radius: 3px;
          margin-bottom: 12px;
          overflow: hidden;
        }
        .ap-progress-bar-fill {
          height: 100%;
          background: linear-gradient(90deg, #F5A623, #FFD700);
          box-shadow: 0 0 12px rgba(245, 166, 35, 0.4);
        }
        .ap-current-label {
          font-size: 13px;
          color: #9A9590;
          margin-bottom: 24px;
          min-height: 1.5em;
        }
        .ap-steps-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .ap-step {
          display: flex;
          align-items: center;
          gap: 12px;
          transition: all 0.3s ease;
        }
        .ap-step.done { opacity: 1; }
        .ap-step.active { opacity: 1; }
        .ap-step.pending { opacity: 0.3; }
        
        .ap-step-indicator {
          width: 24px;
          height: 24px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 11px;
          font-weight: 700;
          flex-shrink: 0;
        }
        .ap-step.done .ap-step-indicator { background: rgba(29, 158, 117, 0.15); color: #1D9E75; }
        .ap-step.active .ap-step-indicator { background: rgba(245, 166, 35, 0.15); color: #F5A623; }
        .ap-step.pending .ap-step-indicator { background: rgba(255,255,255,0.05); color: #5A5650; }
        
        .ap-spinner {
          width: 12px;
          height: 12px;
          border: 2px solid rgba(245, 166, 35, 0.2);
          border-top-color: #F5A623;
          border-radius: 50%;
          animation: ap-spin 0.8s linear infinite;
        }
        @keyframes ap-spin { to { transform: rotate(360deg); } }
        
        .ap-step-label {
          font-size: 13px;
          color: #F0EDE8;
          flex: 1;
        }
        .ap-done-badge {
          font-size: 9px;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          font-weight: 700;
          color: #1D9E75;
          background: rgba(29, 158, 117, 0.1);
          padding: 2px 6px;
          border-radius: 4px;
        }
      `}</style>
    </div>
  );
};
