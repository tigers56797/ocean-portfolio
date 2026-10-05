import { cn } from "@/lib/utils";

const palette = ["#E36A45", "#E0A15A", "#5EAE86", "#6A93C4", "#A98BC4", "#D47A9A"];

export function Avatar({
  name,
  src,
  online,
  className,
}: {
  name: string;
  src?: string | null;
  online?: boolean;
  className?: string;
}) {
  const color = palette[(name.trim().charCodeAt(0) || 0) % palette.length];
  const initial = name.trim().slice(0, 1) || "?";

  return (
    <span className={cn("relative inline-grid size-8 shrink-0 place-items-center", className)}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" className="size-full rounded-full object-cover" />
      ) : (
        <span
          className="grid size-full place-items-center rounded-full text-[13px] font-semibold text-white"
          style={{ backgroundColor: color }}
        >
          {initial}
        </span>
      )}
      {online ? (
        <span className="absolute right-0 bottom-0 size-2.5 rounded-full bg-[#3D9A62] ring-2 ring-[#F6F1EA]" />
      ) : null}
    </span>
  );
}
