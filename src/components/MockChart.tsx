// Minimal dependency-free bar chart with mock data — illustrative only.
const DATA = [
  { label: 'Mon', value: 12 },
  { label: 'Tue', value: 19 },
  { label: 'Wed', value: 7 },
  { label: 'Thu', value: 22 },
  { label: 'Fri', value: 15 },
  { label: 'Sat', value: 9 },
  { label: 'Sun', value: 17 },
];

const WIDTH = 420;
const HEIGHT = 180;
const PADDING = 24;
const BAR_GAP = 12;

export function MockChart() {
  const max = Math.max(...DATA.map((d) => d.value));
  const chartH = HEIGHT - PADDING * 2;
  const barW = (WIDTH - PADDING * 2 - BAR_GAP * (DATA.length - 1)) / DATA.length;

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      role="img"
      aria-label="Mock weekly activity bar chart"
      style={{ width: '100%', maxWidth: WIDTH, height: 'auto' }}
    >
      {/* baseline */}
      <line
        x1={PADDING}
        y1={HEIGHT - PADDING}
        x2={WIDTH - PADDING}
        y2={HEIGHT - PADDING}
        stroke="#d2d2d2"
      />
      {DATA.map((d, i) => {
        const h = (d.value / max) * chartH;
        const x = PADDING + i * (barW + BAR_GAP);
        const y = HEIGHT - PADDING - h;
        return (
          <g key={d.label}>
            <rect x={x} y={y} width={barW} height={h} rx={3} fill="#0066cc" />
            <text
              x={x + barW / 2}
              y={y - 4}
              textAnchor="middle"
              fontSize={11}
              fill="#151515"
            >
              {d.value}
            </text>
            <text
              x={x + barW / 2}
              y={HEIGHT - PADDING + 14}
              textAnchor="middle"
              fontSize={11}
              fill="#6a6e73"
            >
              {d.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
