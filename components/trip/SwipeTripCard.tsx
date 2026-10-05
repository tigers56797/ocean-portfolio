"use client";

import Link from "next/link";
import { useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { cardClass } from "@/components/trip/ui";

const ACTION = 88;

export function SwipeTripCard({
  href,
  onDelete,
  children,
}: {
  href: string;
  onDelete: () => void;
  children: ReactNode;
}) {
  const [offset, setOffset] = useState(0);
  const [dragging, setDragging] = useState(false);
  const offsetRef = useRef(0);
  const startX = useRef(0);
  const startY = useRef(0);
  const origin = useRef(0);
  const axis = useRef<"h" | "v" | null>(null);
  const dragged = useRef(false);
  const tracking = useRef(false);

  function snap(next: number) {
    const value = next < -ACTION / 2 ? -ACTION : 0;
    offsetRef.current = value;
    setOffset(value);
    setDragging(false);
    tracking.current = false;
    axis.current = null;
  }

  function begin(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    tracking.current = true;
    startX.current = event.clientX;
    startY.current = event.clientY;
    origin.current = offsetRef.current;
    axis.current = null;
    dragged.current = false;
  }

  function move(clientX: number, clientY: number) {
    if (!tracking.current) return;
    const dx = clientX - startX.current;
    const dy = clientY - startY.current;
    if (!axis.current) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      axis.current = Math.abs(dx) > Math.abs(dy) ? "h" : "v";
      if (axis.current === "h") setDragging(true);
    }
    if (axis.current !== "h") return;
    dragged.current = true;
    const next = Math.min(0, Math.max(-ACTION, origin.current + dx));
    offsetRef.current = next;
    setOffset(next);
  }

  function end() {
    if (!tracking.current) return;
    if (axis.current === "h") snap(offsetRef.current);
    else {
      tracking.current = false;
      setDragging(false);
      axis.current = null;
    }
  }

  return (
    <div className="relative overflow-hidden rounded-[22px]">
      <button
        type="button"
        onClick={onDelete}
        className="absolute inset-y-0 right-0 flex w-[88px] items-center justify-center bg-[#E36A45] text-[15px] font-semibold text-white"
      >
        刪除
      </button>
      <div
        className={`${cardClass} relative touch-pan-y select-none bg-white ${
          dragging ? "" : "transition-transform duration-200 ease-out"
        }`}
        style={{ transform: `translateX(${offset}px)` }}
        onPointerDown={begin}
        onPointerMove={(event) => move(event.clientX, event.clientY)}
        onPointerUp={end}
        onPointerCancel={end}
        onPointerLeave={(event) => {
          if (event.buttons === 0) end();
        }}
      >
        <Link
          href={href}
          className="block p-4"
          draggable={false}
          onClick={(event) => {
            if (dragged.current || offsetRef.current < 0) {
              event.preventDefault();
              if (offsetRef.current < 0 && !dragged.current) snap(0);
            }
          }}
        >
          {children}
        </Link>
      </div>
    </div>
  );
}
