import type { RawEvent, VisitorPath, PathPoint, Floor, Store, Point } from '../types';
import { FLOORS, getFloor, getAllStores } from './mockData';

class SeededRandom {
  private seed: number;
  constructor(seed: number) {
    this.seed = seed;
  }
  next(): number {
    this.seed = (this.seed * 9301 + 49297) % 233280;
    return this.seed / 233280;
  }
  range(min: number, max: number): number {
    return min + this.next() * (max - min);
  }
  int(min: number, max: number): number {
    return Math.floor(this.range(min, max + 1));
  }
  pick<T>(arr: T[]): T {
    return arr[Math.floor(this.next() * arr.length)];
  }
}

function pointInPolygon(p: Point, poly: Point[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i].x, yi = poly[i].y;
    const xj = poly[j].x, yj = poly[j].y;
    const intersect = ((yi > p.y) !== (yj > p.y)) &&
      (p.x < ((xj - xi) * (p.y - yi)) / (yj - yi + 1e-9) + xi);
    if (intersect) inside = !inside;
  }
  return inside;
}

function pointInRect(p: Point, x: number, y: number, w: number, h: number): boolean {
  return p.x >= x && p.x <= x + w && p.y >= y && p.y <= y + h;
}

function findZoneForPoint(floor: Floor, p: Point): string {
  for (const z of floor.zones) {
    if (pointInPolygon(p, z.polygon)) return z.id;
  }
  return 'zone-unknown';
}

function findStoreForPoint(floor: Floor, p: Point): string | undefined {
  for (const s of floor.stores) {
    if (pointInPolygon(p, s.polygon)) return s.id;
  }
  return undefined;
}

function isNearStoreEntrance(floor: Floor, p: Point, threshold = 40): Store | undefined {
  for (const s of floor.stores) {
    const dx = p.x - s.entrance.x;
    const dy = p.y - s.entrance.y;
    if (Math.sqrt(dx * dx + dy * dy) <= threshold) return s;
  }
  return undefined;
}

function generateVisitorPath(
  rand: SeededRandom,
  visitorId: string,
  baseHour: number
): VisitorPath {
  const floor = rand.pick(FLOORS);
  const startHour = baseHour + rand.range(-0.5, 2);
  const totalPoints = rand.int(6, 20);
  const points: PathPoint[] = [];

  const exits = floor.exits;
  const startExit = rand.pick(exits);
  let current: Point = { ...startExit.position };

  const storesToVisit = rand.int(1, 4);
  const targetStores: Store[] = [];
  const shuffled = [...floor.stores].sort(() => rand.next() - 0.5);
  for (let i = 0; i < storesToVisit && i < shuffled.length; i++) {
    targetStores.push(shuffled[i]);
  }
  targetStores.push(rand.pick(floor.stores));

  let ts = startHour * 3600 * 1000;

  for (let i = 0; i < totalPoints; i++) {
    let target: Point;
    if (i < targetStores.length) {
      const s = targetStores[i];
      if (rand.next() < 0.75) {
        target = {
          x: s.polygon[0].x + rand.range(10, 80),
          y: s.polygon[0].y + rand.range(10, 80),
        };
      } else {
        target = { ...s.entrance };
      }
    } else {
      target = {
        x: rand.range(60, floor.width - 60),
        y: rand.range(60, floor.height - 60),
      };
    }

    const steps = rand.int(3, 8);
    for (let step = 0; step < steps; step++) {
      const t = (step + 1) / steps;
      const p: Point = {
        x: current.x + (target.x - current.x) * t + rand.range(-8, 8),
        y: current.y + (target.y - current.y) * t + rand.range(-8, 8),
      };
      p.x = Math.max(10, Math.min(floor.width - 10, p.x));
      p.y = Math.max(10, Math.min(floor.height - 10, p.y));

      const zoneId = findZoneForPoint(floor, p);
      const storeId = findStoreForPoint(floor, p);

      points.push({
        timestamp: ts,
        zoneId,
        storeId,
        position: p,
      });

      ts += rand.int(15000, 60000);
    }

    current = target;
  }

  const totalDwell =
    points.length > 1
      ? (points[points.length - 1].timestamp - points[0].timestamp) / 60000
      : rand.range(5, 45);

  return {
    visitorId,
    points,
    totalDwell: Math.max(1, Math.min(180, totalDwell)),
  };
}

export function generateDayData(
  dateSeed: number,
  visitorCount = 800
): { events: RawEvent[]; paths: VisitorPath[] } {
  const rand = new SeededRandom(dateSeed);
  const events: RawEvent[] = [];
  const paths: VisitorPath[] = [];

  const peakHours = [11, 12, 13, 18, 19, 20];
  const normalHours = [9, 10, 14, 15, 16, 17, 21];

  for (let i = 0; i < visitorCount; i++) {
    const isPeak = rand.next() < 0.6;
    const baseHour = isPeak ? rand.pick(peakHours) : rand.pick(normalHours);
    const path = generateVisitorPath(rand, `V-${dateSeed}-${i}`, baseHour);
    paths.push(path);

    for (const pt of path.points) {
      const floor = FLOORS.find((f) =>
        f.stores.some(
          (s) =>
            pointInPolygon(pt.position, s.polygon) ||
            pointInRect(pt.position, 0, 0, f.width, f.height)
        )
      ) || FLOORS[0];

      events.push({
        id: `E-${dateSeed}-${i}-${pt.timestamp}`,
        deviceId: `CAM-${rand.int(1, 24)}`,
        deviceType: rand.next() < 0.6 ? 'camera' : 'wifi',
        timestamp: pt.timestamp,
        floor: floor.id,
        zoneId: pt.zoneId,
        storeId: pt.storeId,
        position: pt.position,
        visitorId: path.visitorId,
      });
    }
  }

  return { events, paths };
}

export function computePassByAndEnter(
  paths: VisitorPath[],
  floorId: string
): Record<string, { passBy: number; enter: number }> {
  const floor = getFloor(floorId);
  if (!floor) return {};

  const result: Record<string, { passBy: number; enter: number }> = {};
  for (const s of floor.stores) {
    result[s.id] = { passBy: 0, enter: 0 };
  }

  for (const path of paths) {
    const visited = new Set<string>();
    const passed = new Set<string>();
    for (const pt of path.points) {
      const near = isNearStoreEntrance(floor, pt.position);
      if (near) passed.add(near.id);
      if (pt.storeId) visited.add(pt.storeId);
    }
    for (const id of passed) {
      if (result[id]) result[id].passBy++;
    }
    for (const id of visited) {
      if (result[id]) result[id].enter++;
    }
  }

  return result;
}

export function listEventsByFloor(
  events: RawEvent[],
  floorId: string,
  startHour = 0,
  endHour = 24
): RawEvent[] {
  const start = startHour * 3600 * 1000;
  const end = endHour * 3600 * 1000;
  return events.filter(
    (e) => e.floor === floorId && e.timestamp >= start && e.timestamp < end
  );
}

export function listPathsByFloor(paths: VisitorPath[], floorId: string): VisitorPath[] {
  const floor = getFloor(floorId);
  if (!floor) return [];
  return paths.filter((p) =>
    p.points.some((pt) =>
      floor.stores.some((s) => pointInPolygon(pt.position, s.polygon))
    )
  );
}

export { getAllStores };
