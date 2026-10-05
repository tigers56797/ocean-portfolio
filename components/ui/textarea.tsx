import { cn } from "@/lib/utils";
import { fieldClass } from "@/components/ui/input";

export function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      className={cn(fieldClass, "h-auto min-h-24 resize-none py-3 leading-relaxed", className)}
      {...props}
    />
  );
}
