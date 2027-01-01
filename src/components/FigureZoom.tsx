import { useRef, useState, type PointerEvent, type ReactNode } from "react";

type Props = {
  children: ReactNode;
};

export function FigureZoom({ children }: Props) {
  const [scale, setScale] = useState(1);
  const [tx, setTx] = useState(0);
  const [ty, setTy] = useState(0);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ dist: number; scale: number } | null>(null);
  const pan = useRef<{ x: number; y: number; tx: number; ty: number } | null>(null);

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.current.size === 2) {
      const pts = [...pointers.current.values()];
      pinch.current = { dist: Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y), scale };
      pan.current = null;
      event.currentTarget.setPointerCapture(event.pointerId);
    } else if (scale > 1) {
      pan.current = { x: event.clientX, y: event.clientY, tx, ty };
      event.currentTarget.setPointerCapture(event.pointerId);
    }
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!pointers.current.has(event.pointerId)) return;
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.current.size === 2 && pinch.current) {
      const pts = [...pointers.current.values()];
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      setScale(Math.min(4, Math.max(1, pinch.current.scale * (dist / pinch.current.dist))));
      return;
    }
    if (pan.current && scale > 1) {
      setTx(pan.current.tx + (event.clientX - pan.current.x));
      setTy(pan.current.ty + (event.clientY - pan.current.y));
    }
  }

  function onPointerUp(event: PointerEvent<HTMLDivElement>) {
    pointers.current.delete(event.pointerId);
    if (pointers.current.size < 2) pinch.current = null;
    if (pointers.current.size === 0) pan.current = null;
  }

  return (
    <div className="figure-zoom">
      <div
        className="figure-zoom-stage"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <div style={{ transform: `translate(${tx}px, ${ty}px) scale(${scale})`, transformOrigin: "center center" }}>{children}</div>
      </div>
      <div className="map-tools">
        <span>Pinch to zoom the figure</span>
        <button
          type="button"
          onClick={() => {
            setScale(1);
            setTx(0);
            setTy(0);
          }}
        >
          Reset
        </button>
      </div>
    </div>
  );
}
