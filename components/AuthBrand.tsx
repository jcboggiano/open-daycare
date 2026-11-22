export type AuthBrandVariant = "onGradient" | "onLight";

function SunIcon({ size }: { size: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="#fff"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  );
}

export default function AuthBrand({
  variant = "onGradient",
  showWordmark = true,
}: {
  variant?: AuthBrandVariant;
  showWordmark?: boolean;
}) {
  const onGradient = variant === "onGradient";

  return (
    <div className="flex items-center gap-[13px]">
      <div
        className={`flex items-center justify-center shrink-0 ${
          onGradient
            ? "w-[46px] h-[46px] rounded-[14px] bg-[rgba(255,255,255,0.22)]"
            : "w-[58px] h-[58px] rounded-[18px] bg-[linear-gradient(155deg,#F8C3A8,#F2937A)] shadow-[0_12px_26px_-10px_rgba(238,129,100,0.65)]"
        }`}
      >
        <SunIcon size={onGradient ? 26 : 30} />
      </div>
      {showWordmark && (
        <span
          className={`font-display font-semibold text-[21px] tracking-[0.5px] ${
            onGradient ? "text-white" : "text-[#3F362E]"
          }`}
        >
          OpenDayCare
        </span>
      )}
    </div>
  );
}
