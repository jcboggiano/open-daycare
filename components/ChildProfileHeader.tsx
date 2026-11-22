import type { Child } from "@/lib/children-data";

export default function ChildProfileHeader({ child }: { child: Child }) {
  return (
    <div className="flex items-center gap-[18px]">
      <div
        className="w-[84px] h-[84px] rounded-full font-display font-semibold text-[34px] flex items-center justify-center shrink-0"
        style={{ backgroundColor: child.avatarBg, color: child.avatarFg }}
      >
        {child.initial}
      </div>
      <div className="flex-1">
        <h1 className="font-display font-semibold text-[28px] m-0 text-[#3F362E]">
          {child.name}
        </h1>
        <p className="m-0 mt-[3px] text-[#94887B] text-[15px]">
          {child.age} years · {child.room} Room
        </p>
      </div>
      <a
        href="#"
        className="border-[1.5px] border-[#ECE0D0] bg-[#FFFDF9] text-[#6E6359] font-bold text-[14px] px-4 py-[9px] rounded-xl"
      >
        Edit
      </a>
    </div>
  );
}
