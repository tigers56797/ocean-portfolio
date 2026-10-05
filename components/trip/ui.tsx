export function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[13px] font-medium text-[#6F6760]">{label}</span>
      {children}
    </label>
  );
}

export const cardClass =
  "rounded-[22px] border border-[#E7E0D6] bg-white shadow-[0_8px_24px_rgba(80,56,36,0.05)]";
