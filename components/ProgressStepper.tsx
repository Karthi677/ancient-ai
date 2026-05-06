import React, { useEffect, useRef, useState } from 'react';

export type StepStatus = 'pending' | 'active' | 'done';

export interface Step {
  label: string;
  icon: React.ReactNode;
  status: StepStatus;
}

interface ProgressStepperProps {
  steps: Step[];
}

const CheckIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20,6 9,17 4,12"/>
  </svg>
);

export const ProgressStepper: React.FC<ProgressStepperProps> = ({ steps }) => {
  return (
    <div className="stepper" role="progressbar" aria-label="Analysis progress">
      {steps.map((step, i) => (
        <React.Fragment key={i}>
          <div className={`step ${step.status}`} title={step.label}>
            <div className="step-circle">
              {step.status === 'done' ? <CheckIcon /> : step.icon}
            </div>
            <span className="step-label">{step.label}</span>
          </div>
          {i < steps.length - 1 && (
            <div className="step-connector">
              <div
                className="step-connector-fill"
                style={{ width: step.status === 'done' ? '100%' : '0%' }}
              />
            </div>
          )}
        </React.Fragment>
      ))}
    </div>
  );
};

// ── Helper hook: derive stepper steps from app state ─────────────
export function useStepperSteps(state: {
  hasImage: boolean;
  isPreAnalyzing: boolean;
  preAnalysisResult: boolean;
  isEnhancing: boolean;
  isLoading: boolean;
  resultsAvailable: boolean;
}): Step[] {
  const { hasImage, isPreAnalyzing, preAnalysisResult, isEnhancing, isLoading, resultsAvailable } = state;

  const uploadDone   = hasImage;
  const preDone      = preAnalysisResult && !isPreAnalyzing;
  const enhanceDone  = preDone && !isEnhancing;
  const analysisDone = resultsAvailable;

  const stepStatus = (done: boolean, active: boolean): StepStatus =>
    done ? 'done' : active ? 'active' : 'pending';

  return [
    {
      label: 'Upload',
      status: stepStatus(uploadDone, !hasImage),
      icon: <span style={{ fontSize: 13 }}>①</span>,
    },
    {
      label: 'Pre-Analysis',
      status: stepStatus(preDone, isPreAnalyzing || (hasImage && !preDone && !isLoading)),
      icon: <span style={{ fontSize: 13 }}>②</span>,
    },
    {
      label: 'Enhance',
      status: stepStatus(enhanceDone, isEnhancing),
      icon: <span style={{ fontSize: 13 }}>③</span>,
    },
    {
      label: 'Analysis',
      status: stepStatus(analysisDone, isLoading),
      icon: <span style={{ fontSize: 13 }}>④</span>,
    },
    {
      label: 'Results',
      status: stepStatus(false, analysisDone),
      icon: <span style={{ fontSize: 13 }}>⑤</span>,
    },
  ];
}
