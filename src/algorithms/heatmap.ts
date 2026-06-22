import type { RawEvent, HeatCell, Floor, Point } from '../types';

export const GRID_SIZE = 20;
export const HEAT_RADIUS = 60;

export function buildHeatmapGrid(
  events: RawEvent[],
  floor: Floor,
  gridSize = GRID_SIZE
): HeatCell[] {
  const cols = Math.ceil(floor.width / gridSize);
  const rows = Math.ceil(floor.height / gridSize);
  const grid: number[][] = Array.from({ length: rows }, () => Array(cols).fill(0));

  for (const e of events) {
    if (e.floor !== floor.id) continue;
    const cx = Math.floor(e.position.x / gridSize);
    const cy = Math.floor(e.position.y / gridSize);
    const r = Math.ceil(HEAT_RADIUS / gridSize);
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const nx = cx + dx;
        const ny = cy + dy;
        if (nx < 0 || nx >= cols || ny < 0 || ny >= rows) continue;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist > r) continue;
        const weight = 1 - dist / (r + 1);
        grid[ny][nx] += weight * weight;
      }
    }
  }

  const cells: HeatCell[] = [];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      if (grid[y][x] > 0) {
        cells.push({ x: x * gridSize, y: y * gridSize, value: grid[y][x] });
      }
    }
  }
  return cells;
}

export function normalizeHeat(cells: HeatCell[]): HeatCell[] {
  if (cells.length === 0) return cells;
  let max = 0;
  for (const c of cells) if (c.value > max) max = c.value;
  if (max === 0) return cells;
  return cells.map((c) => ({ ...c, value: c.value / max }));
}

export function colorForHeat(value: number): string {
  const v = Math.max(0, Math.min(1, value));
  if (v < 0.25) {
    const t = v / 0.25;
    return `rgba(78, 205, 196, ${0.15 + t * 0.35})`;
  } else if (v < 0.5) {
    const t = (v - 0.25) / 0.25;
    const r = Math.floor(78 + (255 - 78) * t * 0.5);
    const g = Math.floor(205 + (210 - 205) * t);
    const b = Math.floor(196 - 196 * t);
    return `rgba(${r}, ${g}, ${b}, ${0.4 + t * 0.2})`;
  } else if (v < 0.75) {
    const t = (v - 0.5) / 0.25;
    const r = 255;
    const g = Math.floor(210 - 120 * t);
    const b = Math.floor(63 * (1 - t));
    return `rgba(${r}, ${g}, ${b}, ${0.6 + t * 0.2})`;
  } else {
    const t = (v - 0.75) / 0.25;
    const r = 255;
    const g = Math.floor(90 - 50 * t);
    const b = 0;
    return `rgba(${r}, ${g}, ${b}, ${0.75 + t * 0.25})`;
  }
}

export function aggregateZoneHeat(events: RawEvent[], floor: Floor): Array<{ zoneId: string; count: number; density: number }> {
  const counts: Record<string, number> = {};
  for (const z of floor.zones) counts[z.id] = 0;
  for (const e of events) {
    if (e.floor !== floor.id) continue;
    if (counts[e.zoneId] !== undefined) counts[e.zoneId]++;
  }
  return floor.zones.map((z) => {
    const area = polygonArea(z.polygon);
    return {
      zoneId: z.id,
      count: counts[z.id] || 0,
      density: area > 0 ? (counts[z.id] || 0) / area : 0,
    };
  });
}

function polygonArea(poly: Point[]): number {
  let area = 0;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    area += (poly[j].x + poly[i].x) * (poly[j].y - poly[i].y);
  }
  return Math.abs(area / 2);
}
