"use client";

import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap font-semibold transition active:scale-[0.98] disabled:pointer-events-none disabled:opacity-40 outline-none focus-visible:ring-4 focus-visible:ring-[#E36A45]/20",
  {
    variants: {
      variant: {
        default:
          "bg-[#E36A45] text-white shadow-[0_8px_20px_rgba(227,106,69,0.28)] hover:bg-[#D85E3A]",
        outline:
          "border border-[#E7E0D6] bg-white text-[#2C2824] hover:bg-[#FBF8F4]",
        ghost: "text-[#6F6760] hover:bg-[#F3EEE6]",
        danger: "bg-[#F8E8E4] text-[#B4412C] hover:bg-[#F3D9D2]",
      },
      size: {
        default: "h-12 rounded-2xl px-4 text-base",
        sm: "h-9 rounded-xl px-3 text-sm",
        icon: "size-10 rounded-full",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp className={cn(buttonVariants({ variant, size }), className)} {...props} />
  );
}

export { buttonVariants };
