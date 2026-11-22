import Link from "next/link";
import type { Child } from "@/lib/children-data";

const badgeStyles: Record<string, { bg: string; fg: string }> = {
  PEANUT: { bg: "#FBD8CC", fg: "#D9684A" },
  LACTOSE: { bg: "#F9D2DE", fg: "#C56486" },
  LINK: { bg: "#F9D2DE", fg: "#C56486" },
};

export default function ChildCard({ child }: { child: Child }) {
  const badge = child.allergyBadge ? badgeStyles[child.allergyBadge] : undefined;

  return (
    <Link
      href={`/children/${child.id}`}
      className="flex items-center gap-[14px] min-w-0 bg-[#FFFDF9] border border-[#ECE0D0] rounded-[18px] p-4 shadow-[0_4px_14px_-12px_rgba(120,90,60,0.5)] transition-[transform,border-color] duration-150 hover:border-[#F2A78E] hover:-translate-y-0.5"
    >
      <div
        className="w-12 h-12 rounded-full font-display font-semibold text-[19px] flex items-center justify-center shrink-0"
        style={{ backgroundColor: child.avatarBg, color: child.avatarFg }}
      >
        {child.initial}
      </div>
      <div className="flex-1 min-w-0">
        <div className="font-display font-semibold text-[16px] text-[#3F362E]">
          {child.name}
        </div>
        <div className="text-[13px] text-[#A89A8B]">
          {child.age} years · {child.linkedParentsLabel}
        </div>
      </div>
      {badge ? (
        <span
          className="shrink-0 text-[11px] font-extrabold px-[9px] py-[5px] rounded-full"
          style={{ backgroundColor: badge.bg, color: badge.fg }}
        >
          {child.allergyBadge}
        </span>
      ) : (
        <svg
          className="shrink-0"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#CBB89F"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m9 18 6-6-6-6" />
        </svg>
      )}
    </Link>
  );
}
