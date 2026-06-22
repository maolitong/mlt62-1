import type { Floor } from '../types';

interface Props {
  floor: Floor;
  highlightZones?: string[];
  onStoreClick?: (storeId: string) => void;
  selectedStoreId?: string;
  showLabels?: boolean;
}

export default function FloorMap({
  floor,
  highlightZones = [],
  onStoreClick,
  selectedStoreId,
  showLabels = true,
}: Props) {
  const highlightSet = new Set(highlightZones);

  return (
    <svg
      viewBox={`0 0 ${floor.width} ${floor.height}`}
      className="w-full h-full"
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
          <path
            d="M 40 0 L 0 0 0 40"
            fill="none"
            stroke="rgba(78,205,196,0.08)"
            strokeWidth="1"
          />
        </pattern>
        <linearGradient id="floorBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0B1E3F" />
          <stop offset="100%" stopColor="#0F172A" />
        </linearGradient>
      </defs>

      <rect width={floor.width} height={floor.height} fill="url(#floorBg)" />
      <rect width={floor.width} height={floor.height} fill="url(#grid)" />

      <rect
        x={5}
        y={5}
        width={floor.width - 10}
        height={floor.height - 10}
        fill="none"
        stroke="rgba(78,205,196,0.25)"
        strokeWidth={1.5}
        rx={6}
      />

      {floor.zones
        .filter((z) => z.id.startsWith('zone-') && !z.id.includes('store'))
        .map((z) => {
          const pts = z.polygon.map((p) => `${p.x},${p.y}`).join(' ');
          const isHi = highlightSet.has(z.id);
          return (
            <polygon
              key={z.id}
              points={pts}
              fill={isHi ? 'rgba(255,107,53,0.18)' : 'rgba(78,205,196,0.06)'}
              stroke={isHi ? '#FF6B35' : 'rgba(78,205,196,0.25)'}
              strokeWidth={isHi ? 2 : 1}
              strokeDasharray={isHi ? '' : '4 3'}
            />
          );
        })}

      {floor.stores.map((s) => {
        const pts = s.polygon.map((p) => `${p.x},${p.y}`).join(' ');
        const isSelected = s.id === selectedStoreId;
        return (
          <g
            key={s.id}
            onClick={() => onStoreClick?.(s.id)}
            className={onStoreClick ? 'cursor-pointer' : ''}
          >
            <polygon
              points={pts}
              fill={isSelected ? 'rgba(255,210,63,0.25)' : 'rgba(255,255,255,0.04)'}
              stroke={isSelected ? '#FFD23F' : 'rgba(255,255,255,0.18)'}
              strokeWidth={isSelected ? 2.5 : 1}
              rx={4}
            />
            {showLabels && (
              <>
                <text
                  x={(s.polygon[0].x + s.polygon[2].x) / 2}
                  y={(s.polygon[0].y + s.polygon[2].y) / 2 - 4}
                  textAnchor="middle"
                  fill="#E2E8F0"
                  fontSize={12}
                  fontFamily="JetBrains Mono, monospace"
                >
                  {s.name}
                </text>
                <text
                  x={(s.polygon[0].x + s.polygon[2].x) / 2}
                  y={(s.polygon[0].y + s.polygon[2].y) / 2 + 12}
                  textAnchor="middle"
                  fill="#64748B"
                  fontSize={10}
                  fontFamily="JetBrains Mono, monospace"
                >
                  {s.category}
                </text>
              </>
            )}
            <circle cx={s.entrance.x} cy={s.entrance.y} r={4} fill="#4ECDC4" opacity={0.7} />
          </g>
        );
      })}

      {floor.exits.map((e) => (
        <g key={e.id}>
          <circle
            cx={e.position.x}
            cy={e.position.y}
            r={14}
            fill="rgba(255,107,53,0.2)"
            stroke="#FF6B35"
            strokeWidth={2}
          />
          <text
            x={e.position.x}
            y={e.position.y + 4}
            textAnchor="middle"
            fill="#FF6B35"
            fontSize={11}
            fontWeight="bold"
            fontFamily="JetBrains Mono, monospace"
          >
            EXIT
          </text>
        </g>
      ))}
    </svg>
  );
}
