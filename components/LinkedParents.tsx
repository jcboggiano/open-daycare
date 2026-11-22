import type { Parent } from "@/lib/children-data";

const statusStyles = {
  active: {
    label: "ACTIVE",
    bg: "#CFEBD8",
    fg: "#3E9B6C",
    detail: "active",
  },
  pending: {
    label: "PENDING",
    bg: "#F7E7A6",
    fg: "#9A7B1E",
    detail: "invitation sent",
  },
};

export default function LinkedParents({ parents }: { parents: Parent[] }) {
  return (
    <div className="w-[300px] shrink-0 flex flex-col gap-[14px]">
      <a
        href="#"
        className="flex items-center justify-center gap-[9px] w-full py-[13px] rounded-[14px] bg-[#3F362E] text-white font-extrabold text-[15px]"
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#fff"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
        Day summary
      </a>

      <div className="bg-[#FFFDF9] border border-[#ECE0D0] rounded-2xl p-4 px-[18px]">
        <div className="text-[12.5px] font-extrabold tracking-[0.8px] text-[#8A7C6D] mb-[14px]">
          LINKED PARENTS
        </div>
        <div className="flex flex-col gap-[14px]">
          {parents.map((parent) => {
            const status = statusStyles[parent.status];
            return (
              <div key={parent.id} className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-full text-white font-display font-semibold text-base flex items-center justify-center shrink-0"
                  style={{ backgroundColor: parent.avatarBg }}
                >
                  {parent.initial}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-extrabold text-[14.5px] text-[#3F362E]">
                    {parent.name}
                  </div>
                  <div className="text-[12.5px] text-[#A89A8B]">
                    {parent.role} · {status.detail}
                  </div>
                </div>
                <span
                  className="shrink-0 text-[10.5px] font-extrabold px-[9px] py-1 rounded-full"
                  style={{ backgroundColor: status.bg, color: status.fg }}
                >
                  {status.label}
                </span>
              </div>
            );
          })}
          <a href="#" className="flex items-center gap-3 pt-2">
            <span className="w-10 h-10 rounded-full border-[1.5px] border-dashed border-[#D8CBBA] flex items-center justify-center text-[#B0A290] shrink-0">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 5v14M5 12h14" />
              </svg>
            </span>
            <span className="font-extrabold text-[14.5px] text-[#C5503A]">
              Link another parent
            </span>
          </a>
        </div>
      </div>
    </div>
  );
}
