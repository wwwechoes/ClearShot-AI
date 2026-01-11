
import React, { useState, useRef, useEffect } from 'react';
import { BoundingBox, ImportantArea } from '../types';

interface ImageAnnotatorProps {
  src: string;
  importantAreas?: ImportantArea[];
  onSelectionComplete?: (box: BoundingBox) => void;
  selection?: BoundingBox | null;
  readOnly?: boolean;
}

const ImageAnnotator: React.FC<ImageAnnotatorProps> = ({ 
  src, 
  importantAreas = [], 
  onSelectionComplete,
  selection,
  readOnly = false
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [startPos, setStartPos] = useState<{ x: number, y: number } | null>(null);
  const [currentPos, setCurrentPos] = useState<{ x: number, y: number } | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  const getRelativeCoords = (e: React.MouseEvent) => {
    if (!containerRef.current) return { x: 0, y: 0 };
    const rect = containerRef.current.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * 1000,
      y: ((e.clientY - rect.top) / rect.height) * 1000
    };
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (readOnly) return;
    const coords = getRelativeCoords(e);
    setStartPos(coords);
    setCurrentPos(coords);
    setIsDrawing(true);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDrawing) return;
    setCurrentPos(getRelativeCoords(e));
  };

  const handleMouseUp = () => {
    if (!isDrawing || !startPos || !currentPos || readOnly) {
      setIsDrawing(false);
      return;
    }
    
    const box: BoundingBox = {
      ymin: Math.min(startPos.y, currentPos.y),
      xmin: Math.min(startPos.x, currentPos.x),
      ymax: Math.max(startPos.y, currentPos.y),
      xmax: Math.max(startPos.x, currentPos.x)
    };

    if (Math.abs(box.xmax - box.xmin) > 10 && Math.abs(box.ymax - box.ymin) > 10) {
      onSelectionComplete?.(box);
    }
    
    setIsDrawing(false);
    setStartPos(null);
    setCurrentPos(null);
  };

  return (
    <div 
      ref={containerRef}
      className={`relative w-full rounded-2xl overflow-hidden shadow-2xl bg-black select-none ${!readOnly ? 'cursor-crosshair' : 'cursor-default'}`}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      <img src={src} alt="Annotation target" className="w-full h-auto pointer-events-none" />
      
      {/* Existing Highlights */}
      {importantAreas.map((area, i) => area.box && (
        <div 
          key={i}
          className="absolute border-2 border-blue-500/60 bg-blue-500/10 rounded group pointer-events-none"
          style={{
            top: `${area.box.ymin / 10}%`,
            left: `${area.box.xmin / 10}%`,
            height: `${(area.box.ymax - area.box.ymin) / 10}%`,
            width: `${(area.box.xmax - area.box.xmin) / 10}%`
          }}
        >
          <div className="absolute -top-6 left-0 bg-blue-600 text-white text-[10px] font-bold px-2 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity">
            {area.label}
          </div>
        </div>
      ))}

      {/* User Selection Box */}
      {isDrawing && startPos && currentPos && (
        <div 
          className="absolute border-2 border-white/80 bg-white/20 rounded pointer-events-none"
          style={{
            top: `${Math.min(startPos.y, currentPos.y) / 10}%`,
            left: `${Math.min(startPos.x, currentPos.x) / 10}%`,
            height: `${Math.abs(currentPos.y - startPos.y) / 10}%`,
            width: `${Math.abs(currentPos.x - startPos.x) / 10}%`
          }}
        />
      )}

      {/* Persistent Selection */}
      {selection && (
        <div 
          className="absolute border-2 border-yellow-400/80 bg-yellow-400/10 rounded ring-4 ring-yellow-400/20"
          style={{
            top: `${selection.ymin / 10}%`,
            left: `${selection.xmin / 10}%`,
            height: `${(selection.ymax - selection.ymin) / 10}%`,
            width: `${(selection.xmax - selection.xmin) / 10}%`
          }}
        >
          <div className="absolute -top-7 left-0 flex items-center bg-yellow-400 text-black text-[10px] font-bold px-2 py-1 rounded shadow-lg">
            Focused Area
          </div>
        </div>
      )}
    </div>
  );
};

export default ImageAnnotator;
