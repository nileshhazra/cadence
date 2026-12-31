import React from 'react';
import type { WheelOfLife } from '../types';
import { WHEEL_META } from '../data/defaults';

interface WheelOfLifeChartProps {
  wheel: WheelOfLife;
  size?: number;
}

const GROUP_COLOR: Record<string, string> = {
  Work: '#1a73e8',
  Health: '#34a853',
  Relationships: '#ea4335',
  Joy: '#fbbc04',
};

export const WheelOfLifeChart: React.FC<WheelOfLifeChartProps> = ({ wheel, size = 220 }) => {
  const cx = size / 2;
  const cy = size / 2;
  const maxR = size * 0.35;
  const count = WHEEL_META.length;
  const angleStep = (Math.PI * 2) / count;

  const polygonPoints = WHEEL_META.map((item, i) => {
    const val = Math.max(0, Math.min(10, wheel[item.key] ?? 0));
    const r = (val / 10) * maxR;
    const angle = -Math.PI / 2 + i * angleStep;
    return {
      x: cx + Math.cos(angle) * r,
      y: cy + Math.sin(angle) * r,
      val,
      item,
    };
  });

  const pointsAttr = polygonPoints.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className="mx-auto block overflow-visible"
      aria-label="Wheel of Life chart"
    >
      {[0.25, 0.5, 0.75, 1].map((scale) => (
        <circle
          key={scale}
          cx={cx}
          cy={cy}
          r={maxR * scale}
          fill="none"
          stroke="var(--ring-track)"
          strokeDasharray={scale < 1 ? '2 3' : undefined}
          strokeWidth={1}
        />
      ))}

      {WHEEL_META.map((item, i) => {
        const angle = -Math.PI / 2 + i * angleStep;
        const xEnd = cx + Math.cos(angle) * maxR;
        const yEnd = cy + Math.sin(angle) * maxR;
        const lx = cx + Math.cos(angle) * (maxR + 20);
        const ly = cy + Math.sin(angle) * (maxR + 16);
        return (
          <g key={item.key}>
            <line x1={cx} y1={cy} x2={xEnd} y2={yEnd} stroke="var(--ring-track)" strokeWidth={1} />
            <text
              x={lx}
              y={ly}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize="9.5"
              fontWeight="500"
              fill="var(--bg-text-secondary)"
            >
              {item.label}
            </text>
          </g>
        );
      })}

      <polygon
        points={pointsAttr}
        fill="rgba(26, 115, 232, 0.14)"
        stroke="#1a73e8"
        strokeWidth={2}
        strokeLinejoin="round"
        style={{ transition: 'all 420ms cubic-bezier(0.05, 0.7, 0.1, 1)' }}
      />

      {polygonPoints.map((p) => (
        <circle
          key={p.item.key}
          cx={p.x}
          cy={p.y}
          r={3}
          fill={GROUP_COLOR[p.item.group] ?? '#224f88'}
          stroke="var(--surface-card)"
          strokeWidth={1.5}
        />
      ))}
    </svg>
  );
};
