export interface Point {
  x: number;
  y: number;
}

export interface RawEvent {
  id: string;
  deviceId: string;
  deviceType: 'camera' | 'wifi';
  timestamp: number;
  floor: string;
  zoneId: string;
  storeId?: string;
  position: Point;
  visitorId: string;
}

export interface Zone {
  id: string;
  name: string;
  polygon: Point[];
}

export interface Store {
  id: string;
  name: string;
  category: string;
  polygon: Point[];
  entrance: Point;
}

export interface ExitPoint {
  id: string;
  name: string;
  position: Point;
}

export interface Floor {
  id: string;
  name: string;
  width: number;
  height: number;
  zones: Zone[];
  stores: Store[];
  exits: ExitPoint[];
}

export interface HeatCell {
  x: number;
  y: number;
  value: number;
}

export interface SankeyNode {
  id: string;
  name: string;
  layer: number;
  value: number;
}

export interface SankeyLink {
  source: string;
  target: string;
  value: number;
}

export interface PathPoint {
  timestamp: number;
  zoneId: string;
  storeId?: string;
  position: Point;
}

export interface VisitorPath {
  visitorId: string;
  points: PathPoint[];
  totalDwell: number;
}

export interface HourlyStats {
  hour: number;
  count: number;
}

export interface StoreStats {
  storeId: string;
  storeName: string;
  passByCount: number;
  enterCount: number;
  conversionRate: number;
  avgDwellMinutes: number;
}

export interface CompareResult {
  baselineLabel: string;
  activityLabel: string;
  baselineHourly: HourlyStats[];
  activityHourly: HourlyStats[];
  baselineAvgDwell: number;
  activityAvgDwell: number;
  baselinePeak: number;
  activityPeak: number;
}

export interface EvacuationResult {
  exitFlows: Record<string, number>;
  congestedZones: string[];
  estimatedTimeMinutes: number;
  riskHeat: HeatCell[];
}
