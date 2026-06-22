import type { VisitorPath, SankeyNode, SankeyLink, PathPoint } from '../types';

export interface FrequentPath {
  sequence: string[];
  count: number;
  percentage: number;
}

export function extractZoneSequence(path: VisitorPath): string[] {
  const seq: string[] = [];
  let last: string | null = null;
  for (const p of path.points) {
    if (p.zoneId !== last) {
      seq.push(p.zoneId);
      last = p.zoneId;
    }
  }
  return seq;
}

export function extractStoreSequence(path: VisitorPath): string[] {
  const seq: string[] = [];
  let last: string | null = null;
  for (const p of path.points) {
    if (p.storeId && p.storeId !== last) {
      seq.push(p.storeId);
      last = p.storeId;
    }
  }
  return seq;
}

export function countFrequentPaths(
  paths: VisitorPath[],
  minLength = 2,
  topN = 10
): FrequentPath[] {
  const counter = new Map<string, number>();
  for (const path of paths) {
    const seq = extractStoreSequence(path);
    if (seq.length < minLength) continue;
    for (let len = minLength; len <= Math.min(seq.length, 5); len++) {
      for (let i = 0; i + len <= seq.length; i++) {
        const sub = seq.slice(i, i + len).join('→');
        counter.set(sub, (counter.get(sub) || 0) + 1);
      }
    }
  }
  const total = paths.length || 1;
  const list: FrequentPath[] = Array.from(counter.entries())
    .map(([k, v]) => ({
      sequence: k.split('→'),
      count: v,
      percentage: (v / total) * 100,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, topN);
  return list;
}

export function buildSankeyFromPaths(
  paths: VisitorPath[],
  zoneNameMap: Record<string, string>
): { nodes: SankeyNode[]; links: SankeyLink[] } {
  const nodeSet = new Map<string, { layer: number; value: number }>();
  const linkMap = new Map<string, number>();

  for (const path of paths) {
    const seq: Array<{ id: string; name: string }> = [];
    seq.push({ id: 'entry', name: '入口' });
    let lastStore: string | null = null;
    for (const p of path.points) {
      if (p.storeId && p.storeId !== lastStore) {
        const name = zoneNameMap[p.storeId] || p.storeId;
        seq.push({ id: p.storeId, name });
        lastStore = p.storeId;
      }
    }
    seq.push({ id: 'exit', name: '出口' });

    for (let i = 0; i < seq.length; i++) {
      const existing = nodeSet.get(seq[i].id);
      const layer = i === 0 ? 0 : i === seq.length - 1 ? 2 : 1;
      if (existing) {
        existing.value++;
        existing.layer = Math.max(existing.layer, layer);
      } else {
        nodeSet.set(seq[i].id, { layer, value: 1 });
      }
      if (i > 0) {
        const key = `${seq[i - 1].id}|${seq[i].id}`;
        linkMap.set(key, (linkMap.get(key) || 0) + 1);
      }
    }
  }

  const idToName: Record<string, string> = { entry: '入口', exit: '出口' };
  for (const path of paths) {
    for (const p of path.points) {
      if (p.storeId) idToName[p.storeId] = zoneNameMap[p.storeId] || p.storeId;
    }
  }

  const nodes: SankeyNode[] = Array.from(nodeSet.entries()).map(([id, v]) => ({
    id,
    name: idToName[id] || id,
    layer: v.layer,
    value: v.value,
  }));

  const links: SankeyLink[] = Array.from(linkMap.entries()).map(([k, v]) => {
    const [source, target] = k.split('|');
    return { source, target, value: v };
  });

  return { nodes, links };
}
