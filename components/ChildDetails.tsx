import type { Child } from "@/lib/children-data";

export default function ChildDetails({ child }: { child: Child }) {
  const rows = [
    { label: "Date of birth", value: child.birthDate ?? "—" },
    { label: "Room", value: child.room ?? "—" },
    { label: "Admission", value: child.admission ?? "—" },
  ];

  return (
    <div className="bg-[#FFFDF9] border border-[#ECE0D0] rounded-2xl overflow-hidden">
      {rows.map((row, index) => (
        <div
          key={row.label}
          className={`flex justify-between px-[18px] py-[15px] text-[14.5px] ${
            index < rows.length - 1 ? "border-b border-[#F0E6D8]" : ""
          }`}
        >
          <span className="text-[#94887B]">{row.label}</span>
          <span className="font-extrabold text-[#3F362E]">{row.value}</span>
        </div>
      ))}
    </div>
  );
}
