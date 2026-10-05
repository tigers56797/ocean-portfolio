"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export const Sheet = Dialog.Root;
export const SheetTrigger = Dialog.Trigger;
export const SheetClose = Dialog.Close;

export function SheetContent({
  title,
  description,
  children,
  className,
}: {
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Dialog.Portal>
      <Dialog.Overlay className="trip-sheet-overlay fixed inset-0 z-50 bg-[#2C2824]/40" />
      <Dialog.Content
        className={cn(
          "trip-sheet-content fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[88dvh] w-full max-w-[900px] flex-col rounded-t-[28px] bg-white outline-none",
          className,
        )}
      >
        <div className="flex justify-center pt-3">
          <div className="h-1.5 w-10 rounded-full bg-[#E4DDD3]" />
        </div>
        <div className="flex items-start justify-between gap-3 px-5 pt-4 pb-1">
          <div className="min-w-0">
            <Dialog.Title className="text-[20px] font-semibold tracking-tight text-[#2C2824]">
              {title}
            </Dialog.Title>
            {description ? (
              <Dialog.Description className="mt-1 text-sm text-[#8A8178]">
                {description}
              </Dialog.Description>
            ) : (
              <Dialog.Description className="sr-only">{title}</Dialog.Description>
            )}
          </div>
          <Dialog.Close
            className="grid size-9 shrink-0 place-items-center rounded-full text-[#8A8178] hover:bg-[#F6F1EA]"
            aria-label="關閉"
          >
            <X className="size-5" />
          </Dialog.Close>
        </div>
        <div className="overflow-y-auto px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          {children}
        </div>
      </Dialog.Content>
    </Dialog.Portal>
  );
}
