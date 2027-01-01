import { colorFor, type Pin } from "../data/wiring";

type Props = {
  pins: Pin[];
  selectedPin: number | null;
  onSelectPin: (pin: number) => void;
};

export function ConnectorFace({ pins, selectedPin, onSelectPin }: Props) {
  const cols = Math.min(pins.length, 10);
  const rows = Math.ceil(pins.length / cols);
  const cw = 9.6;
  const ch = 12;
  const w = cols * cw + 4;
  const h = rows * ch + 6;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} width="100%" className="pin-face" role="img" aria-label="Connector pin face">
      <rect x="1" y="1" width={w - 2} height={h - 2} rx="2" fill="#161b22" stroke="#30363d" strokeWidth="0.5" />
      {pins.map((p, i) => {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const x = 3 + col * cw;
        const y = 4 + row * ch;
        const sw = cw - 2.6;
        const { base, stripe, none } = colorFor(p.color);
        const active = p.pin === selectedPin;
        return (
          <g key={`${p.pin}-${i}`} onClick={() => onSelectPin(p.pin)} style={{ cursor: "pointer" }}>
            <rect
              x={x}
              y={y}
              width={sw}
              height="6.4"
              rx="1"
              fill={none ? "#0d1117" : base}
              stroke={active ? "#f8fafc" : "#30363d"}
              strokeWidth={active ? 1 : 0.3}
            />
            {stripe ? <rect x={x} y={y + 2.4} width={sw} height="1.7" fill={stripe} /> : null}
            {none ? (
              <text x={x + sw / 2} y={y + 4.4} textAnchor="middle" fontSize="2.4" fill="#64748b">
                —
              </text>
            ) : null}
            <text
              x={x + sw / 2}
              y={y + 10.4}
              textAnchor="middle"
              fontSize="2.9"
              fontWeight={active ? 700 : 400}
              fill={active ? "#f8fafc" : "#94a3b8"}
            >
              {p.pin}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
