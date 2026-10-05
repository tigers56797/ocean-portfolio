import { cn } from "@/lib/utils";

export const fieldClass =
  "h-12 w-full rounded-2xl border border-[#E7E0D6] bg-[#FFFCF8] px-3.5 text-base text-[#2C2824] outline-none transition placeholder:text-[#B3AAA2] focus:border-[#E36A45] focus:ring-4 focus:ring-[#E36A45]/15";

export function Input({ className, ...props }: React.ComponentProps<"input">) {
  return <input className={cn(fieldClass, className)} {...props} />;
}
