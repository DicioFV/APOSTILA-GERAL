// ========================================
// DIAGRAMA DE ACORDES (VIOLÃO)
// SVG visual com posição dos dedos
// ========================================

interface Props {
  name: string;
  fingers: [number, number][]; // [string_index, fret] — string 0=E agudo, 5=E grave
  barFret?: number;
}

export default function ChordDiagram({ name, fingers, barFret }: Props) {
  const strings = 6;
  const frets = 5;
  const cellW = 18;
  const cellH = 22;
  const offsetX = 25;
  const offsetY = 28;
  const totalW = offsetX + cellW * (strings - 1) + 25;
  const totalH = offsetY + cellH * frets + 30;

  return (
    <div className="inline-flex flex-col items-center">
      <svg width={totalW} height={totalH} viewBox={`0 0 ${totalW} ${totalH}`}>
        {/* Chord name */}
        <text
          x={offsetX + (cellW * (strings - 1)) / 2}
          y={14}
          textAnchor="middle"
          fontSize={16}
          fontWeight="bold"
          fill="#333"
          fontFamily="Inter, sans-serif"
        >
          {name}
        </text>

        {/* Nut (top bar) */}
        <rect
          x={offsetX - 1}
          y={offsetY - 3}
          width={cellW * (strings - 1) + 2}
          height={5}
          fill="#222"
          rx={1}
        />

        {/* Fret lines */}
        {Array.from({ length: frets + 1 }).map((_, i) => (
          <line
            key={`fret-${i}`}
            x1={offsetX}
            y1={offsetY + i * cellH}
            x2={offsetX + cellW * (strings - 1)}
            y2={offsetY + i * cellH}
            stroke="#bbb"
            strokeWidth={0.8}
          />
        ))}

        {/* String lines */}
        {Array.from({ length: strings }).map((_, i) => (
          <line
            key={`str-${i}`}
            x1={offsetX + i * cellW}
            y1={offsetY}
            x2={offsetX + i * cellW}
            y2={offsetY + frets * cellH}
            stroke="#888"
            strokeWidth={i === 0 ? 0.8 : i === 5 ? 1.5 : 1}
          />
        ))}

        {/* Barre chord */}
        {barFret && (
          <rect
            x={offsetX - 3}
            y={offsetY + (barFret - 0.5) * cellH - 5}
            width={cellW * (strings - 1) + 6}
            height={10}
            fill="#444"
            rx={5}
          />
        )}

        {/* Finger positions */}
        {fingers.map(([stringNum, fret], i) => {
          const x = offsetX + stringNum * cellW;
          if (fret === 0) {
            // Open string — small circle above nut
            return (
              <circle
                key={i}
                cx={x}
                cy={offsetY - 10}
                r={4}
                fill="none"
                stroke="#666"
                strokeWidth={1.5}
              />
            );
          }
          // Fretted note — filled circle
          return (
            <circle
              key={i}
              cx={x}
              cy={offsetY + (fret - 0.5) * cellH}
              r={6.5}
              fill="#333"
              stroke="#111"
              strokeWidth={0.5}
            />
          );
        })}

        {/* String names at bottom */}
        {['E', 'B', 'G', 'D', 'A', 'E'].map((s, i) => (
          <text
            key={`name-${i}`}
            x={offsetX + i * cellW}
            y={offsetY + frets * cellH + 16}
            textAnchor="middle"
            fontSize={8}
            fill="#999"
            fontFamily="Inter, sans-serif"
          >
            {s}
          </text>
        ))}
      </svg>
    </div>
  );
}
