// ========================================
// COMPONENTE DE TECLADO MUSICAL
// Desenho SVG de teclas com destaque
// ========================================

interface Props {
  highlightNotes?: string[];
  label?: string;
  octaves?: number;
}

// All note names for reference
// const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const WHITE_NOTES = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const BLACK_NOTE_OFFSETS: Record<string, number> = {
  'C#': 0.65,
  'D#': 1.75,
  'F#': 3.7,
  'G#': 4.75,
  'A#': 5.85,
};

export default function PianoKeyboard({ highlightNotes = [], label, octaves = 2 }: Props) {
  const whiteKeyW = 36;
  const whiteKeyH = 120;
  const blackKeyW = 24;
  const blackKeyH = 75;
  const totalWhiteKeys = WHITE_NOTES.length * octaves;
  const width = totalWhiteKeys * whiteKeyW + 2;
  const height = whiteKeyH + 30;

  const isHighlighted = (note: string) => highlightNotes.includes(note);

  return (
    <div className="inline-flex flex-col items-center">
      {label && <p className="text-sm font-medium mb-2 text-gray-700">{label}</p>}
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        {/* White keys */}
        {Array.from({ length: totalWhiteKeys }).map((_, i) => {
          const note = WHITE_NOTES[i % 7];
          const highlighted = isHighlighted(note);
          return (
            <g key={`white-${i}`}>
              <rect
                x={i * whiteKeyW + 1}
                y={0}
                width={whiteKeyW - 1}
                height={whiteKeyH}
                fill={highlighted ? '#fde047' : 'white'}
                stroke="#ccc"
                strokeWidth={1}
                rx={0}
                ry={3}
              />
              <text
                x={i * whiteKeyW + whiteKeyW / 2}
                y={whiteKeyH - 8}
                textAnchor="middle"
                fontSize={10}
                fill={highlighted ? '#92400e' : '#999'}
                fontWeight={highlighted ? 'bold' : 'normal'}
              >
                {note}
              </text>
            </g>
          );
        })}

        {/* Black keys */}
        {Array.from({ length: octaves }).map((_, oct) => (
          Object.entries(BLACK_NOTE_OFFSETS).map(([note, offset]) => {
            const highlighted = isHighlighted(note);
            const x = (oct * 7 + offset) * whiteKeyW - blackKeyW / 2 + whiteKeyW / 2;
            return (
              <rect
                key={`black-${oct}-${note}`}
                x={x}
                y={0}
                width={blackKeyW}
                height={blackKeyH}
                fill={highlighted ? '#d4a017' : '#333'}
                rx={0}
                ry={3}
              />
            );
          })
        ))}

        {/* Finger numbers for highlighted notes */}
        {highlightNotes.map((note, i) => {
          const whiteIndex = WHITE_NOTES.indexOf(note);
          if (whiteIndex === -1) return null;
          return (
            <circle
              key={`dot-${i}`}
              cx={whiteIndex * whiteKeyW + whiteKeyW / 2 + 1}
              cy={whiteKeyH - 30}
              r={10}
              fill="#d4a017"
              opacity={0.9}
            />
          );
        })}
      </svg>
    </div>
  );
}
