import React, { useState, useRef, useCallback, useEffect } from 'react';
import { LeftRightIcon, SideBySideIcon, FadeIcon, LoupeIcon, DifferenceIcon, ResetIcon, EyeDropperIcon } from './Icons';
import { Spinner } from './Spinner';

interface Region {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface ImageComparatorProps {
  originalUrl: string;
  restoredUrl: string;
  predictedRegions: Region[] | null;
  hoveredPredictionIndex: number | null;
  onHoverRegion: (index: number | null) => void;
}

type Mode = 'split-screen' | 'side-by-side' | 'fade' | 'loupe' | 'difference' | 'inspector';

const modeOptions: { key: Mode; label: string; icon: React.ReactElement }[] = [
  { key: 'split-screen', label: 'Split', icon: <LeftRightIcon className="w-5 h-5" /> },
  { key: 'side-by-side', label: 'Side-by-Side', icon: <SideBySideIcon className="w-5 h-5" /> },
  { key: 'fade', label: 'Fade', icon: <FadeIcon className="w-5 h-5" /> },
  { key: 'loupe', label: 'Loupe', icon: <LoupeIcon className="w-5 h-5" /> },
  { key: 'difference', label: 'Difference', icon: <DifferenceIcon className="w-5 h-5" /> },
  { key: 'inspector', label: 'Inspector', icon: <EyeDropperIcon className="w-5 h-5" /> },
];

export const ImageComparator: React.FC<ImageComparatorProps> = (props) => {
  const [mode, setMode] = useState<Mode>('split-screen');
  const [transform, setTransform] = useState({ scale: 1, x: 0, y: 0 });
  const isPanning = useRef(false);
  const lastMousePos = useRef({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  const handleWheel = (e: React.WheelEvent) => {
      e.preventDefault();
      const { deltaY } = e;
      const scaleAmount = -deltaY / 500;
      const newScale = Math.min(Math.max(1, transform.scale + scaleAmount), 10);
      
      const rect = containerRef.current!.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;

      const imageX = (mouseX - transform.x) / transform.scale;
      const imageY = (mouseY - transform.y) / transform.scale;

      const newX = mouseX - imageX * newScale;
      const newY = mouseY - imageY * newScale;

      setTransform({ scale: newScale, x: newX, y: newY });
  };

  const handleMouseDown = (e: React.MouseEvent) => {
      e.preventDefault();
      isPanning.current = true;
      lastMousePos.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseUp = () => {
      isPanning.current = false;
  };

  const handleMouseMove = (e: React.MouseEvent) => {
      if (!isPanning.current) return;
      const dx = e.clientX - lastMousePos.current.x;
      const dy = e.clientY - lastMousePos.current.y;
      setTransform(t => ({ ...t, x: t.x + dx, y: t.y + dy }));
      lastMousePos.current = { x: e.clientX, y: e.clientY };
  };
  
  const resetTransform = () => setTransform({ scale: 1, x: 0, y: 0 });

  const imageStyle = { 
    transform: `scale(${transform.scale}) translate(${transform.x / transform.scale}px, ${transform.y / transform.scale}px)`, 
    transformOrigin: '0 0',
    cursor: isPanning.current ? 'grabbing' : 'grab',
  };

  const ModeSwitcher = () => (
    <div className="absolute top-2 right-2 z-30 bg-white/70 dark:bg-stone-900/70 backdrop-blur-sm p-1 rounded-lg flex items-center gap-1 border border-stone-200 dark:border-stone-700/50">
      {modeOptions.map((option) => (
        <button
          key={option.key}
          onClick={() => setMode(option.key)}
          className={`p-2 rounded-md transition-colors duration-200 ${
            mode === option.key
              ? 'bg-amber-100 dark:bg-amber-900/50 text-amber-600 dark:text-amber-400'
              : 'text-stone-500 dark:text-stone-400 hover:bg-stone-200/50 dark:hover:bg-stone-700/50'
          }`}
          aria-label={`Switch to ${option.label} view`}
          title={option.label}
        >
          {option.icon}
        </button>
      ))}
    </div>
  );
  
  const ResetControls = () => (
    <div className="absolute bottom-2 left-1/2 -translate-x-1/2 z-20 bg-white/70 dark:bg-stone-900/70 backdrop-blur-sm p-1 rounded-lg flex items-center gap-2 border border-stone-200 dark:border-stone-700/50">
      <span className="text-xs font-semibold px-2 text-stone-600 dark:text-stone-300">Zoom: {transform.scale.toFixed(1)}x</span>
      <button onClick={resetTransform} className="p-1 rounded-md text-stone-600 dark:text-stone-300 hover:bg-stone-200/50 dark:hover:bg-stone-700/50" title="Reset view">
          <ResetIcon className="w-5 h-5"/>
      </button>
    </div>
  );

  return (
    <div 
        className="relative"
        ref={containerRef}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
    >
      <ModeSwitcher />
      {mode === 'split-screen' && <SplitScreenView {...props} imageStyle={imageStyle} />}
      {mode === 'side-by-side' && <SideBySideView {...props} imageStyle={imageStyle} />}
      {mode === 'fade' && <FadeView {...props} imageStyle={imageStyle} />}
      {mode === 'loupe' && <LoupeView {...props} imageStyle={imageStyle} />}
      {mode === 'difference' && <DifferenceView {...props} imageStyle={imageStyle} />}
      {mode === 'inspector' && <InspectorView {...props} imageStyle={imageStyle} />}
      <ResetControls />
    </div>
  );
};

interface ViewProps extends ImageComparatorProps {
  imageStyle: React.CSSProperties;
}

const PredictionBoxes: React.FC<{
  predictedRegions: Region[] | null;
  hoveredPredictionIndex: number | null;
  onHoverRegion: (index: number | null) => void;
  isClipped?: boolean;
}> = ({ predictedRegions, hoveredPredictionIndex, onHoverRegion, isClipped = false }) => {
  const renderBox = (index: number, isHovered: boolean) => {
    const region = predictedRegions?.[index];
    if (!region) return null;

    const baseStyle: React.CSSProperties = {
      position: 'absolute',
      left: `${region.x}%`,
      top: `${region.y}%`,
      width: `${region.width}%`,
      height: `${region.height}%`,
      boxSizing: 'border-box',
      transition: 'all 200ms ease-in-out',
      pointerEvents: 'auto',
    };

    if (isHovered) {
      return (
        <div
          style={{
            ...baseStyle,
            backgroundColor: 'rgba(252, 211, 77, 0.4)',
            border: '4px solid rgba(217, 119, 6, 1)',
            boxShadow: '0 0 12px rgba(245, 158, 11, 0.6)',
            transform: 'scale(1.03)',
            zIndex: 20,
            animation: 'pulsate 1.5s ease-in-out infinite',
          }}
          onMouseEnter={() => onHoverRegion(index)}
          onMouseLeave={() => onHoverRegion(null)}
          aria-hidden="true"
        />
      );
    }

    return (
      <div
        style={{
          ...baseStyle,
          backgroundColor: 'rgba(245, 158, 11, 0.2)',
          border: '2px solid rgba(245, 158, 11, 0.6)',
          zIndex: 1,
        }}
        onMouseEnter={() => onHoverRegion(index)}
        onMouseLeave={() => onHoverRegion(null)}
        aria-hidden="true"
      />
    );
  };
  
  if (isClipped) {
    return (
      <>
        {predictedRegions?.map((_, index) => {
          if (index === hoveredPredictionIndex) return null;
          return <React.Fragment key={index}>{renderBox(index, false)}</React.Fragment>;
        })}
      </>
    );
  }

  return (
    <>
      {predictedRegions?.map((_, index) => (
        <React.Fragment key={index}>{renderBox(index, index === hoveredPredictionIndex)}</React.Fragment>
      ))}
    </>
  );
};

const SplitScreenView: React.FC<ViewProps> = ({
  originalUrl,
  restoredUrl,
  predictedRegions,
  hoveredPredictionIndex,
  onHoverRegion,
  imageStyle,
}) => {
  const [sliderPosition, setSliderPosition] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMove = useCallback((clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
    const percent = (x / rect.width) * 100;
    setSliderPosition(percent);
  }, []);

  const handleMouseDown = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    e.stopPropagation(); // Prevent pan from activating
    setIsDragging(true);
  };

  const handleMouseUp = useCallback(() => setIsDragging(false), []);
  
  const handleMouseMove = useCallback((e: MouseEvent) => isDragging && handleMove(e.clientX), [isDragging, handleMove]);
  const handleTouchMove = useCallback((e: TouchEvent) => isDragging && handleMove(e.touches[0].clientX), [isDragging, handleMove]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    
    el.addEventListener('mousemove', handleMouseMove);
    el.addEventListener('mouseup', handleMouseUp);
    el.addEventListener('touchmove', handleTouchMove);
    el.addEventListener('touchend', handleMouseUp);
    
    return () => {
      el.removeEventListener('mousemove', handleMouseMove);
      el.removeEventListener('mouseup', handleMouseUp);
      el.removeEventListener('touchmove', handleTouchMove);
      el.removeEventListener('touchend', handleMouseUp);
    };
  }, [handleMouseMove, handleMouseUp, handleTouchMove]);

  const restoredImageClipStyle = { clipPath: `polygon(0 0, ${sliderPosition}% 0, ${sliderPosition}% 100%, 0 100%)` };

  return (
    <div
      ref={containerRef}
      className="relative w-full aspect-[4/3] max-h-[60vh] select-none cursor-ew-resize overflow-hidden rounded-lg bg-stone-100 dark:bg-stone-800"
      onMouseDown={e => e.stopPropagation()} // Stop global pan
      onMouseMove={e => isDragging && e.stopPropagation()} // Stop global pan while dragging slider
    >
      <div style={imageStyle}>
        <img src={originalUrl} alt="Original Manuscript" className="absolute inset-0 w-full h-full object-contain pointer-events-none" draggable={false} />
        
        <div className="absolute inset-0 w-full h-full pointer-events-none" style={restoredImageClipStyle}>
          <img src={restoredUrl} alt="Restored Manuscript" className="w-full h-full object-contain" draggable={false} />
          <PredictionBoxes {...{ predictedRegions, hoveredPredictionIndex, onHoverRegion }} isClipped />
        </div>

        {hoveredPredictionIndex !== null && (
          <PredictionBoxes {...{ predictedRegions, hoveredPredictionIndex, onHoverRegion }} />
        )}
      </div>

      <div 
        className="absolute top-0 bottom-0 w-1 bg-amber-500/80 shadow-lg" 
        style={{ left: `${sliderPosition}%`, zIndex: 30, cursor: 'ew-resize' }}
        onMouseDown={handleMouseDown}
        onTouchStart={handleMouseDown}
      >
        <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-10 w-10 bg-amber-500 rounded-full flex items-center justify-center text-white shadow-xl pointer-events-none">
          <LeftRightIcon className="w-6 h-6 transform rotate-90" />
        </div>
      </div>
    </div>
  );
};

const SideBySideView: React.FC<ViewProps> = ({ originalUrl, restoredUrl, imageStyle, ...props }) => {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-stone-100 dark:bg-stone-800">
                <h4 className="absolute top-2 left-2 z-10 bg-black/50 text-white px-2 py-1 rounded text-xs font-bold">Original</h4>
                <div style={imageStyle}>
                    <img src={originalUrl} alt="Original Manuscript" className="w-full h-full object-contain" />
                    <PredictionBoxes {...props} />
                </div>
            </div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-stone-100 dark:bg-stone-800">
                <h4 className="absolute top-2 left-2 z-10 bg-black/50 text-white px-2 py-1 rounded text-xs font-bold">Restored</h4>
                <div style={imageStyle}>
                    <img src={restoredUrl} alt="Restored Manuscript" className="w-full h-full object-contain" />
                    <PredictionBoxes {...props} />
                </div>
            </div>
        </div>
    );
};

const FadeView: React.FC<ViewProps> = ({ originalUrl, restoredUrl, imageStyle, ...props }) => {
  const [fadePosition, setFadePosition] = useState(50);
  return (
    <div className="space-y-2">
      <div className="relative w-full aspect-[4/3] max-h-[60vh] overflow-hidden rounded-lg bg-stone-100 dark:bg-stone-800">
        <div style={imageStyle}>
            <img src={originalUrl} alt="Original Manuscript" className="absolute inset-0 w-full h-full object-contain" />
            <img src={restoredUrl} alt="Restored Manuscript" className="absolute inset-0 w-full h-full object-contain transition-opacity duration-75" style={{ opacity: fadePosition / 100 }} />
            <PredictionBoxes {...props} />
        </div>
      </div>
      <div className="flex items-center gap-2 px-2 pt-2">
        <span className="text-sm font-medium text-stone-600 dark:text-stone-300">Original</span>
        <input
          type="range"
          min="0"
          max="100"
          value={fadePosition}
          onChange={(e) => setFadePosition(Number(e.target.value))}
          className="w-full h-2 bg-stone-200 rounded-lg appearance-none cursor-pointer dark:bg-stone-700"
          aria-label="Fade between original and restored images"
        />
        <span className="text-sm font-medium text-stone-600 dark:text-stone-300">Restored</span>
      </div>
    </div>
  );
};

const LoupeView: React.FC<ViewProps> = ({ originalUrl, restoredUrl, imageStyle, ...props }) => {
    const [loupeState, setLoupeState] = useState({ visible: false, x: 0, y: 0 });
    const containerRef = useRef<HTMLDivElement>(null);
    const LOUPE_SIZE = 150;
    const ZOOM = 3;

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!containerRef.current) return;
        const rect = containerRef.current.getBoundingClientRect();
        setLoupeState({
            visible: true,
            x: e.clientX - rect.left,
            y: e.clientY - rect.top
        });
    };

    const handleMouseLeave = () => {
        setLoupeState(s => ({ ...s, visible: false }));
    };

    return (
        <div 
            ref={containerRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            className="relative w-full aspect-[4/3] max-h-[60vh] overflow-hidden rounded-lg cursor-none bg-stone-100 dark:bg-stone-800"
        >
            <div style={imageStyle}>
                <img src={originalUrl} alt="Original Manuscript" className="w-full h-full object-contain" />
                <PredictionBoxes {...props} />
            </div>
            {loupeState.visible && (
                <div
                    style={{
                        position: 'absolute',
                        left: loupeState.x,
                        top: loupeState.y,
                        width: LOUPE_SIZE,
                        height: LOUPE_SIZE,
                        transform: 'translate(-50%, -50%)',
                        borderRadius: '50%',
                        border: '4px solid white',
                        boxShadow: '0 5px 15px rgba(0,0,0,0.3)',
                        backgroundImage: `url(${restoredUrl})`,
                        backgroundRepeat: 'no-repeat',
                        backgroundSize: `calc(100% * ${ZOOM}) calc(100% * ${ZOOM})`,
                        backgroundPosition: `-${loupeState.x * ZOOM - LOUPE_SIZE / 2}px -${loupeState.y * ZOOM - LOUPE_SIZE / 2}px`,
                        pointerEvents: 'none',
                        zIndex: 40,
                    }}
                />
            )}
        </div>
    );
};

const DifferenceView: React.FC<ViewProps> = ({ originalUrl, restoredUrl, imageStyle, ...props }) => {
    const [diffUrl, setDiffUrl] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        setIsLoading(true);
        setDiffUrl(null);

        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) return;

        const img1 = new Image();
        const img2 = new Image();
        img1.crossOrigin = "Anonymous";
        img2.crossOrigin = "Anonymous";
        
        let img1Loaded = false;
        let img2Loaded = false;

        const generateDiff = () => {
            if (!img1Loaded || !img2Loaded) return;
            
            const w = img1.naturalWidth;
            const h = img1.naturalHeight;
            canvas.width = w;
            canvas.height = h;

            ctx.drawImage(img1, 0, 0);
            const originalData = ctx.getImageData(0, 0, w, h).data;
            
            ctx.clearRect(0, 0, w, h);
            ctx.drawImage(img2, 0, 0);
            const restoredData = ctx.getImageData(0, 0, w, h).data;
            
            const diffImageData = ctx.createImageData(w, h);
            const diffData = diffImageData.data;

            for (let i = 0; i < diffData.length; i += 4) {
                const diff = Math.abs(originalData[i] - restoredData[i]) + Math.abs(originalData[i + 1] - restoredData[i + 1]) + Math.abs(originalData[i + 2] - restoredData[i + 2]);

                if (diff > 30) { // Threshold to ignore minor compression artifacts
                    diffData[i] = 255; diffData[i + 1] = 193; diffData[i + 2] = 7; diffData[i + 3] = 255;
                } else {
                    diffData[i] = originalData[i]; diffData[i+1] = originalData[i+1]; diffData[i+2] = originalData[i+2]; diffData[i+3] = 100;
                }
            }
            
            ctx.putImageData(diffImageData, 0, 0);
            setDiffUrl(canvas.toDataURL());
            setIsLoading(false);
        };

        img1.onload = () => { img1Loaded = true; generateDiff(); };
        img2.onload = () => { img2Loaded = true; generateDiff(); };

        img1.src = originalUrl;
        img2.src = restoredUrl;
        
    }, [originalUrl, restoredUrl]);

    return (
        <div className="relative w-full aspect-[4/3] max-h-[60vh] overflow-hidden rounded-lg bg-stone-100 dark:bg-stone-800 flex items-center justify-center">
            {isLoading && <div className="flex items-center gap-2 text-stone-500 dark:text-stone-400"><Spinner /> Generating Difference...</div>}
            {diffUrl && (
                <div style={imageStyle}>
                    <img src={originalUrl} alt="Original Manuscript" className="absolute inset-0 w-full h-full object-contain opacity-20" />
                    <img src={diffUrl} alt="Difference Mask" className="absolute inset-0 w-full h-full object-contain" />
                    <PredictionBoxes {...props} />
                </div>
            )}
        </div>
    );
};

const InspectorView: React.FC<ViewProps> = ({ originalUrl, restoredUrl, imageStyle, ...props }) => {
    const [inspectorData, setInspectorData] = useState<{
        visible: boolean;
        x: number;
        y: number;
        originalColor: string;
        restoredColor: string;
    }>({ visible: false, x: 0, y: 0, originalColor: 'N/A', restoredColor: 'N/A' });

    const originalCanvasRef = useRef<HTMLCanvasElement>(null);
    const restoredCanvasRef = useRef<HTMLCanvasElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const canvases = [originalCanvasRef.current, restoredCanvasRef.current];
        const urls = [originalUrl, restoredUrl];
        
        canvases.forEach((canvas, i) => {
            if (!canvas) return;
            const ctx = canvas.getContext('2d');
            const img = new Image();
            img.crossOrigin = "Anonymous";
            img.onload = () => {
                canvas.width = img.naturalWidth;
                canvas.height = img.naturalHeight;
                ctx?.drawImage(img, 0, 0);
            };
            img.src = urls[i];
        });

    }, [originalUrl, restoredUrl]);

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!containerRef.current || !originalCanvasRef.current || !restoredCanvasRef.current) return;
        const rect = containerRef.current.getBoundingClientRect();
        
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;

        const originalCtx = originalCanvasRef.current.getContext('2d', { willReadFrequently: true });
        const restoredCtx = restoredCanvasRef.current.getContext('2d', { willReadFrequently: true });

        const [imgX, imgY] = [
            (mouseX / rect.width) * originalCanvasRef.current.width,
            (mouseY / rect.height) * originalCanvasRef.current.height
        ];

        const p1 = originalCtx?.getImageData(imgX, imgY, 1, 1).data;
        const p2 = restoredCtx?.getImageData(imgX, imgY, 1, 1).data;

        setInspectorData({
            visible: true,
            x: mouseX,
            y: mouseY,
            originalColor: p1 ? `rgb(${p1[0]}, ${p1[1]}, ${p1[2]})` : 'N/A',
            restoredColor: p2 ? `rgb(${p2[0]}, ${p2[1]}, ${p2[2]})` : 'N/A',
        });
    };

    const handleMouseLeave = () => {
        setInspectorData(d => ({ ...d, visible: false }));
    };

    return (
        <div 
            ref={containerRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            className="relative w-full aspect-[4/3] max-h-[60vh] overflow-hidden rounded-lg cursor-crosshair bg-stone-100 dark:bg-stone-800"
        >
            <canvas ref={originalCanvasRef} style={{ display: 'none' }} />
            <canvas ref={restoredCanvasRef} style={{ display: 'none' }} />
            <div style={imageStyle}>
                <img src={originalUrl} alt="Original Manuscript" className="w-full h-full object-contain" />
                <PredictionBoxes {...props} />
            </div>
            {inspectorData.visible && (
                <div 
                    className="absolute z-40 p-2 text-xs text-white bg-black/70 rounded-md pointer-events-none"
                    style={{ left: inspectorData.x + 15, top: inspectorData.y + 15 }}
                >
                    <div>X: {Math.round(inspectorData.x)}, Y: {Math.round(inspectorData.y)}</div>
                    <div className="flex items-center gap-2 mt-1">
                        <div className="w-3 h-3 rounded-sm border border-white/50" style={{ backgroundColor: inspectorData.originalColor }} />
                        <span>Orig: {inspectorData.originalColor}</span>
                    </div>
                     <div className="flex items-center gap-2 mt-1">
                        <div className="w-3 h-3 rounded-sm border border-white/50" style={{ backgroundColor: inspectorData.restoredColor }} />
                        <span>Rest: {inspectorData.restoredColor}</span>
                    </div>
                </div>
            )}
        </div>
    );
};