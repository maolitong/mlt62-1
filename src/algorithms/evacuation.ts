import type { EvacuationResult, HeatCell, Floor, RawEvent } from '../types';
import { buildHeatmapGrid } from './heatmap';

export function simulateEvacuation(
  floor: Floor,
  currentEvents: RawEvent[],
  scenario: 'fire' | 'earthquake' = 'fire'
): EvacuationResult {
  const totalPeople = new Set(currentEvents.map((e) => e.visitorId)).size;
  const exitCount = floor.exits.length;
  const perExitBase = totalPeople > 0 ? Math.ceil(totalPeople / exitCount) : 0;

  const exitFlows: Record<string, number> = {};
  for (const exit of floor.exits) {
    const factor = 0.8 + Math.random() * 0.4;
    exitFlows[exit.id] = Math.ceil(perExitBase * factor);
  }

  const congestionZones = floor.zones
    .filter((z) => {
      const zonePeople = currentEvents.filter((e) => e.zoneId === z.id).length;
      return zonePeople > totalPeople * 0.08;
    })
    .map((z) => z.id);

  const avgDistance = floor.exits.length > 0
    ? floor.exits.reduce((s, e) => {
        const dx = e.position.x - floor.width / 2;
        const dy = e.position.y - floor.height / 2;
        return s + Math.sqrt(dx * dx + dy * dy);
      }, 0) / floor.exits.length
    : 300;

  const peoplePerMinute = 30;
  const walkSpeed = 80;
  const travelMinutes = avgDistance / walkSpeed;
  const flowMinutes = totalPeople / (peoplePerMinute * exitCount);
  const estimatedTimeMinutes = Math.ceil(
    Math.max(travelMinutes, flowMinutes) + (scenario === 'fire' ? 2 : 1)
  );

  const riskCells: HeatCell[] = buildHeatmapGrid(currentEvents, floor, 30).map((c) => ({
    x: c.x,
    y: c.y,
    value: c.value * 1.5,
  }));

  return {
    exitFlows,
    congestedZones: congestionZones,
    estimatedTimeMinutes,
    riskHeat: riskCells,
  };
}
