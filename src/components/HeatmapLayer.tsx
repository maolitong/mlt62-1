import { useEffect, useRef } from 'react';
import type { HeatCell, Floor } from '../types';
import { colorForHeat, GRID_SIZE } from '../algorithms/heatmap';

interface Props {
  floor: Floor;
  cells: HeatCell[];
  breathing?: boolean;
  tint?: 'heat' | 'risk';
}

export default function HeatmapLayer({ floor, cells, breathing = true, tint = 'heat' }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = floor.width;
    canvas.height = floor.height;
    ctx.clearRect(0, 0, floor.width, floor.height);

    for (const cell of cells) {
      if (tint === 'risk') {
        const v = Math.max(0, Math.min(1, cell.value));
        const r = 255;
        const g = Math.floor(80 * (1 - v));
        const b = 0;
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${0.25 + v * 0.55})`;
      } else {
        ctx.fillStyle = colorForHeat(cell.value);
      }
      ctx.beginPath();
      ctx.arc(
        cell.x + GRID_SIZE / 2,
        cell.y + GRID_SIZE / 2,
        GRID_SIZE * 1.3,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
  }, [floor, cells, tint]);

  return (
    <canvas
      ref={canvasRef}
      className={`absolute inset-0 w-full h-full pointer-events-none ${
        breathing ? 'animate-pulse-slow' : ''
      }`}
      style={{ mixBlendMode: 'screen' }}
    />
  );
}
