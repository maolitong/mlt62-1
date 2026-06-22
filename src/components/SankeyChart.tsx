import { useMemo, useState } from 'react';
import type { SankeyNode, SankeyLink } from '../types';

interface Props {
  nodes: SankeyNode[];
  links: SankeyLink[];
  width?: number;
  height?: number;
}

const LAYER_COLORS = ['#4ECDC4', '#FFD23F', '#FF6B35'];

export default function SankeyChart({ nodes, links, width = 760, height = 420 }: Props) {
  const [hoverLink, setHoverLink] = useState<string | null>(null);
  const [hoverNode, setHoverNode] = useState<string | null>(null);

  const layout = useMemo(() => {
    const padX = 90;
    const padY = 40;
    const layerCount = 3;
    const layerWidth = (width - padX * 2) / (layerCount - 1);
    const byLayer: SankeyNode[][] = [[], [], []];
    for (const n of nodes) {
      byLayer[Math.min(2, Math.max(0, n.layer))].push(n);
    }

    const maxValue = Math.max(...byLayer.flat().map((n) => n.value), 1);
    const maxBarH = height - padY * 2;
    const totalPerLayer = byLayer.map((arr) => arr.reduce((s, n) => s + n.value, 0));

    const positioned: Record<
      string,
      { x: number; y: number; w: number; h: number; node: SankeyNode }
    > = {};

    byLayer.forEach((layer, li) => {
      const spacing = 16;
      const totalHeight = layer.reduce((s, n) => {
        const h = (n.value / maxValue) * maxBarH * 0.9;
        return s + Math.max(18, h);
      }, 0) + spacing * (layer.length - 1);
      let y = padY + (height - padY * 2 - totalHeight) / 2;
      for (const n of layer) {
        const h = Math.max(18, (n.value / maxValue) * maxBarH * 0.9);
        positioned[n.id] = {
          x: padX + li * layerWidth,
          y,
          w: 16,
          h,
          node: n,
        };
        y += h + spacing;
      }
    });

    return { positioned, padX, padY, layerWidth };
  }, [nodes, width, height]);

  const sourceOffsets: Record<string, number> = {};
  const targetOffsets: Record<string, number> = {};
  for (const n of nodes) {
    sourceOffsets[n.id] = 0;
    targetOffsets[n.id] = 0;
  }

  const sortedLinks = [...links].sort((a, b) => {
    const sa = layout.positioned[a.source];
    const sb = layout.positioned[b.source];
    if (!sa || !sb) return 0;
    return sa.y - sb.y;
  });

  return (
    <div className="relative w-full" style={{ aspectRatio: `${width} / ${height}` }}>
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full">
        {sortedLinks.map((l, i) => {
          const s = layout.positioned[l.source];
          const t = layout.positioned[l.target];
          if (!s || !t) return null;
          const maxVal = Math.max(...links.map((x) => x.value), 1);
          const thickness = Math.max(2, (l.value / maxVal) * 28);

          const sy = s.y + sourceOffsets[l.source] + thickness / 2;
          sourceOffsets[l.source] += thickness + 1;
          const ty = t.y + targetOffsets[l.target] + thickness / 2;
          targetOffsets[l.target] += thickness + 1;

          const x1 = s.x + s.w;
          const y1 = sy;
          const x2 = t.x;
          const y2 = ty;
          const cx1 = x1 + (x2 - x1) * 0.5;
          const cx2 = x1 + (x2 - x1) * 0.5;

          const isHover = hoverLink === `${l.source}->${l.target}` ||
            hoverNode === l.source || hoverNode === l.target;

          const gradId = `grad-${i}`;

          return (
            <g key={`${l.source}-${l.target}-${i}`}>
              <defs>
                <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor={LAYER_COLORS[s.node.layer]} stopOpacity="0.7" />
                  <stop offset="100%" stopColor={LAYER_COLORS[t.node.layer]} stopOpacity="0.7" />
                </linearGradient>
              </defs>
              <path
                d={`M ${x1} ${y1} C ${cx1} ${y1}, ${cx2} ${y2}, ${x2} ${y2}`}
                stroke={`url(#${gradId})`}
                strokeWidth={thickness}
                fill="none"
                opacity={isHover ? 0.9 : 0.45}
                onMouseEnter={() => setHoverLink(`${l.source}->${l.target}`)}
                onMouseLeave={() => setHoverLink(null)}
                className="transition-opacity duration-200 cursor-pointer"
              />
            </g>
          );
        })}

        {Object.entries(layout.positioned).map(([id, pos]) => (
          <g
            key={id}
            onMouseEnter={() => setHoverNode(id)}
            onMouseLeave={() => setHoverNode(null)}
            className="cursor-pointer"
          >
            <rect
              x={pos.x}
              y={pos.y}
              width={pos.w}
              height={pos.h}
              rx={3}
              fill={LAYER_COLORS[pos.node.layer]}
              opacity={hoverNode === id || hoverNode === null ? 0.95 : 0.35}
            />
            <text
              x={pos.node.layer === 2 ? pos.x - 8 : pos.x + pos.w + 8}
              y={pos.y + pos.h / 2}
              textAnchor={pos.node.layer === 2 ? 'end' : 'start'}
              dominantBaseline="middle"
              fill="#E2E8F0"
              fontSize={12}
              fontFamily="JetBrains Mono, monospace"
            >
              {pos.node.name}
            </text>
            <text
              x={pos.node.layer === 2 ? pos.x - 8 : pos.x + pos.w + 8}
              y={pos.y + pos.h / 2 + 14}
              textAnchor={pos.node.layer === 2 ? 'end' : 'start'}
              dominantBaseline="middle"
              fill={LAYER_COLORS[pos.node.layer]}
              fontSize={11}
              fontFamily="JetBrains Mono, monospace"
            >
              {pos.node.value} 人次
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
