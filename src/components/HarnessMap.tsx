import { useRef, useState, type PointerEvent } from "react";
import { HARNESS_RUNS, HEX, MAP_NODES, NODE_LINKS } from "../data/wiring";

type Props = {
  selectedHarness: string | null;
  selectedNode: string | null;
  readingNodeIds?: Set<string>;
  onSelectHarness: (id: string) => void;
  onSelectNode: (id: string) => void;
};

export function HarnessMap({ selectedHarness, selectedNode, readingNodeIds, onSelectHarness, onSelectNode }: Props) {
  const hasSel = selectedHarness !== null || selectedNode !== null;
  const activeNode = selectedNode ? MAP_NODES.find((n) => n.id === selectedNode) ?? null : null;
  const activeLinks = selectedNode
    ? NODE_LINKS.filter((l) => l.from === selectedNode || l.to === selectedNode)
    : [];
  const connectedNodeIds = new Set<string>();
  for (const l of activeLinks) {
    connectedNodeIds.add(l.from);
    connectedNodeIds.add(l.to);
  }
  const activeHarnessObj = selectedHarness ? HARNESS_RUNS.find((h) => h.id === selectedHarness) ?? null : null;

  const labelBox = activeNode
    ? (() => {
        const text = activeNode.short;
        const w = Math.max(22, text.length * 2.55 + 6);
        const goLeft = activeNode.x > 74;
        const rawX = goLeft ? activeNode.x - w - 4 : activeNode.x + 4;
        const x = Math.max(5, Math.min(115 - w, rawX));
        const y = Math.max(8, Math.min(152, activeNode.y - 4.2));
        return { x, y, w, h: 7.4, text };
      })()
    : null;

  const [scale, setScale] = useState(1);
  const [tx, setTx] = useState(0);
  const [ty, setTy] = useState(0);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ dist: number; scale: number } | null>(null);
  const pan = useRef<{ x: number; y: number; tx: number; ty: number } | null>(null);

  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 1 && scale > 1) {
      pan.current = { x: e.clientX, y: e.clientY, tx, ty };
      (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
    }
    if (pointers.current.size === 2) {
      const pts = [...pointers.current.values()];
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      pinch.current = { dist, scale };
      pan.current = null;
      (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
    }
  }

  function zoomBy(delta: number) {
    setScale((value) => Math.min(4, Math.max(1, Number((value + delta).toFixed(2)))));
  }

  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2 && pinch.current) {
      const pts = [...pointers.current.values()];
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      const next = Math.min(4, Math.max(1, pinch.current.scale * (dist / pinch.current.dist)));
      setScale(next);
      return;
    }
    if (pan.current && scale > 1) {
      setTx(pan.current.tx + (e.clientX - pan.current.x));
      setTy(pan.current.ty + (e.clientY - pan.current.y));
    }
  }

  function onPointerUp(e: PointerEvent<HTMLDivElement>) {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) pinch.current = null;
    if (pointers.current.size === 0) pan.current = null;
  }

  function resetView() {
    setScale(1);
    setTx(0);
    setTy(0);
  }

  return (
    <div className="map-shell">
      <div
        className="map-viewport"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <div className="map-stage" style={{ transform: `translate(${tx}px, ${ty}px) scale(${scale})` }}>
          <svg viewBox="0 0 120 164" width="100%" role="img" aria-label="Top-down 1994 Ranger harness map">
            <text x="60" y="5.5" textAnchor="middle" fontSize="2.7" fontWeight={600} letterSpacing="0.5" fill="#64748b">
              FRONT
            </text>
            <text x="60" y="161" textAnchor="middle" fontSize="2.7" fontWeight={600} letterSpacing="0.5" fill="#64748b">
              REAR
            </text>
            <text x="5" y="84" textAnchor="middle" fontSize="2.5" fontWeight={600} fill="#475569" transform="rotate(-90 5 84)">
              LH · DRIVER
            </text>
            <text x="115" y="84" textAnchor="middle" fontSize="2.5" fontWeight={600} fill="#475569" transform="rotate(90 115 84)">
              RH · PASSENGER
            </text>

            <rect x="10.5" y="21" width="4.5" height="19" rx="2" fill="#131922" stroke="#252e3d" strokeWidth="0.6" />
            <rect x="105" y="21" width="4.5" height="19" rx="2" fill="#131922" stroke="#252e3d" strokeWidth="0.6" />
            <rect x="10.5" y="114" width="4.5" height="20" rx="2" fill="#131922" stroke="#252e3d" strokeWidth="0.6" />
            <rect x="105" y="114" width="4.5" height="20" rx="2" fill="#131922" stroke="#252e3d" strokeWidth="0.6" />

            <path
              d="M 24 8.5 L 96 8.5 Q 104 8.5 104 16.5 L 104 147 Q 104 154 97 154 L 23 154 Q 16 154 16 147 L 16 16.5 Q 16 8.5 24 8.5 Z"
              fill="#121720"
              stroke="#2a3444"
              strokeWidth="0.9"
            />
            <rect x="23" y="10.5" width="74" height="3.2" rx="1.4" fill="#18202c" stroke="#263142" strokeWidth="0.45" />
            <rect x="19.5" y="15.5" width="81" height="43.5" rx="3" fill="#10151e" stroke="#1e2736" strokeWidth="0.5" />
            <rect x="47" y="24" width="26" height="25" rx="3.5" fill="#151c27" stroke="#222c3c" strokeWidth="0.55" />
            <line x1="17" y1="60.5" x2="103" y2="60.5" stroke="#2f3b4e" strokeWidth="0.85" />
            <path d="M 21 62.5 L 99 62.5 L 96 73 L 24 73 Z" fill="#151c27" stroke="#222c3c" strokeWidth="0.5" />
            <rect x="20" y="73" width="80" height="26.5" rx="2.5" fill="#10151e" stroke="#1e2736" strokeWidth="0.5" />
            <rect x="50" y="62.5" width="20" height="32" rx="2.5" fill="#141a24" stroke="#1e2736" strokeWidth="0.45" />
            <line x1="16.5" y1="101.5" x2="103.5" y2="101.5" stroke="#2f3b4e" strokeWidth="0.9" />
            <rect x="21" y="104" width="78" height="46" rx="2" fill="#0f141c" stroke="#1f2937" strokeWidth="0.6" />
            <rect x="44" y="116" width="24" height="20" rx="3" fill="#141b26" stroke="#222c3c" strokeWidth="0.5" />

            {HARNESS_RUNS.map((h) => {
              const isSelectedHarness = selectedHarness === h.id;
              const isNodeParent = activeNode !== null && activeNode.harnesses.includes(h.id);
              const strokeColor = isSelectedHarness ? h.accent : "#38bdf8";
              const lineOpacity = !hasSel ? 0.72 : isSelectedHarness ? 1 : isNodeParent ? 0.42 : 0.12;
              const strokeWidth = isSelectedHarness ? 1.45 : !hasSel ? 0.95 : isNodeParent ? 1.0 : 0.65;
              return (
                <g key={h.id} onClick={() => onSelectHarness(h.id)} style={{ cursor: "pointer" }}>
                  {h.paths.map((d, idx) => (
                    <g key={idx}>
                      {isSelectedHarness ? (
                        <path d={d} fill="none" stroke={h.accent} strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" opacity={0.24} />
                      ) : null}
                      <path
                        d={d}
                        fill="none"
                        stroke={strokeColor}
                        strokeWidth={strokeWidth}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        opacity={lineOpacity}
                      />
                      <path d={d} fill="none" stroke="transparent" strokeWidth={5.5} strokeLinecap="round" strokeLinejoin="round" />
                    </g>
                  ))}
                </g>
              );
            })}

            {activeLinks.map((l, idx) => {
              const c = HEX[l.color] ?? "#f59e0b";
              const bright = l.color === "BLK" ? "#cbd5e1" : c;
              return (
                <g key={idx} pointerEvents="none">
                  <path d={l.path} fill="none" stroke={bright} strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" opacity={0.28} />
                  <path d={l.path} fill="none" stroke={bright} strokeWidth={1.35} strokeLinecap="round" strokeLinejoin="round" />
                </g>
              );
            })}

            {MAP_NODES.map((n) => {
              const isSelected = selectedNode === n.id;
              const isEndpoint = selectedNode !== null && !isSelected && connectedNodeIds.has(n.id);
              const onSelectedHarness = activeHarnessObj !== null && activeHarnessObj.nodes.includes(n.id);
              const dim = hasSel && !isSelected && !isEndpoint && !onSelectedHarness;
              const r = isSelected ? 2.5 : isEndpoint || onSelectedHarness ? 1.95 : 1.45;
              const fill = isSelected ? "#ffffff" : isEndpoint ? "#f59e0b" : onSelectedHarness ? "#e0f2fe" : n.kind === "ground" ? "#94a3b8" : "#38bdf8";
              const stroke = isSelected ? "#38bdf8" : isEndpoint ? "#fef3c7" : onSelectedHarness ? activeHarnessObj?.accent ?? "#38bdf8" : "#0d1117";
              return (
                <g
                  key={n.id}
                  onClick={(ev) => {
                    ev.stopPropagation();
                    onSelectNode(n.id);
                  }}
                  style={{ cursor: "pointer" }}
                  opacity={dim ? 0.16 : 1}
                >
                  {isSelected ? <circle cx={n.x} cy={n.y} r={4.4} fill="none" stroke="#38bdf8" strokeWidth="0.7" opacity={0.85} /> : null}
                  {isEndpoint ? <circle cx={n.x} cy={n.y} r={3.3} fill="none" stroke="#f59e0b" strokeWidth="0.55" opacity={0.85} /> : null}
                  <circle cx={n.x} cy={n.y} r={r} fill={fill} stroke={stroke} strokeWidth="0.55" />
                  {readingNodeIds?.has(n.id) ? <circle cx={n.x + 1.7} cy={n.y - 1.7} r={0.85} fill="#fbbf24" stroke="#0d1117" strokeWidth="0.25" /> : null}
                  <circle cx={n.x} cy={n.y} r={4.2} fill="transparent" />
                </g>
              );
            })}

            {labelBox ? (
              <g pointerEvents="none">
                <rect x={labelBox.x} y={labelBox.y} width={labelBox.w} height={labelBox.h} rx="2" fill="#0f172a" stroke="#38bdf8" strokeWidth="0.55" opacity={0.96} />
                <text x={labelBox.x + labelBox.w / 2} y={labelBox.y + 4.9} textAnchor="middle" fontSize="3.1" fontWeight={700} fill="#f8fafc">
                  {labelBox.text}
                </text>
              </g>
            ) : null}
          </svg>
        </div>
      </div>
      <div className="map-tools">
        <span>Pinch or use zoom buttons. At 1x, swipe to scroll the page.</span>
        <button type="button" onClick={() => zoomBy(-0.5)}>
          Zoom out
        </button>
        <button type="button" onClick={() => zoomBy(0.5)}>
          Zoom in
        </button>
        <button type="button" onClick={resetView}>
          Reset view
        </button>
      </div>
    </div>
  );
}
