import Link from "next/link";
import AuthBrand from "@/components/AuthBrand";
import AuthSubmitButton from "@/components/AuthSubmitButton";
import { activationData, signInData } from "@/lib/auth-data";

export default function ActivatePage() {
  const inputClass =
    "w-full px-4 py-[14px] rounded-[14px] border-[1.5px] border-[#EADFD0] bg-white text-[15px] text-[#3F362E] placeholder:text-[#B6A99B] focus:outline-none";
  const labelClass =
    "text-[12px] font-bold tracking-[0.7px] text-[#94887B] mb-[8px]";

  return (
    <main className="min-h-screen flex items-center justify-center bg-[#FBF4EC] p-10">
      <div className="w-full max-w-[440px]">
        <div className="mb-[22px]">
          <AuthBrand variant="onLight" showWordmark={false} />
        </div>

        <h1 className="font-display font-semibold text-[32px] leading-[1.15] m-0 mb-[8px] text-[#3F362E]">
          {activationData.title}
        </h1>
        <p className="m-0 mb-[26px] text-[#94887B] text-[15.5px] leading-[1.55]">
          {activationData.description}
        </p>

        <div className="flex items-center gap-[14px] bg-white border-[1.5px] border-[#EADFD0] rounded-[16px] p-[14px_16px] mb-[22px]">
          <div className="w-[44px] h-[44px] rounded-full bg-[#A9D9E8] text-[#1F7A93] font-display font-semibold text-[19px] flex items-center justify-center shrink-0">
            M
          </div>
          <div>
            <div className="text-[13px] text-[#94887B]">
              {activationData.invitedLabel}
            </div>
            <div className="font-display font-semibold text-[17px] text-[#3F362E]">
              {activationData.childAndRoom}
            </div>
          </div>
        </div>

        <div className={labelClass}>{activationData.inviteCodeLabel}</div>
        <input
          defaultValue={activationData.inviteCode}
          className={`${inputClass} font-display text-[18px] font-bold tracking-[3px] mb-[18px]`}
        />

        <div className={labelClass}>{activationData.emailLabel}</div>
        <input
          type="email"
          defaultValue={activationData.email}
          className={`${inputClass} mb-[18px]`}
        />

        <div className={labelClass}>{activationData.passwordLabel}</div>
        <input
          type="password"
          placeholder={signInData.passwordPlaceholder}
          className={`${inputClass} border-[#F2A78E] mb-[18px]`}
        />

        <label className="flex items-start gap-3 bg-[#FBF1D6] rounded-[14px] p-[14px_16px] mb-[24px] cursor-pointer">
          <span className="shrink-0 w-6 h-6 rounded-[8px] bg-[#5FB97E] flex items-center justify-center mt-px">
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#fff"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </span>
          <span className="text-[14px] text-[#8A7234] leading-[1.45]">
            {activationData.consentLabel}
          </span>
        </label>

        <AuthSubmitButton href="/">{activationData.submit}</AuthSubmitButton>

        <p className="text-center m-0 mt-[22px] text-[#94887B] text-[14.5px]">
          {activationData.switchLabel}{" "}
          <Link
            href={activationData.switchHref}
            className="text-[#C5503A] font-extrabold"
          >
            {activationData.switchText}
          </Link>
        </p>
      </div>
    </main>
  );
}
