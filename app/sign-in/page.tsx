import Link from "next/link";
import AuthBrand from "@/components/AuthBrand";
import AuthSubmitButton from "@/components/AuthSubmitButton";
import { signInData } from "@/lib/auth-data";

export default function SignInPage() {
  const inputClass =
    "w-full px-4 py-[14px] rounded-[14px] border-[1.5px] border-[#EADFD0] bg-white text-[15px] text-[#3F362E] placeholder:text-[#B6A99B] focus:outline-none";
  const labelClass =
    "text-[12px] font-bold tracking-[0.7px] text-[#94887B] mb-[8px]";

  return (
    <main className="min-h-screen grid grid-cols-[1.05fr_1fr] bg-[#FBF4EC]">
      <section className="relative overflow-hidden flex flex-col justify-between bg-[linear-gradient(155deg,#F6A98E_0%,#F2937A_45%,#EC7E62_100%)] p-[56px_60px] text-white">
        <div className="absolute w-[420px] h-[420px] rounded-full bg-[rgba(255,255,255,0.12)] top-[-140px] right-[-120px]" />
        <div className="absolute w-[300px] h-[300px] rounded-full bg-[rgba(255,255,255,0.10)] bottom-[-110px] left-[-80px]" />

        <div className="relative">
          <AuthBrand variant="onGradient" />
        </div>

        <div className="relative">
          <h1 className="font-display font-semibold text-[42px] leading-[1.12] m-0 mb-[18px]">
            {signInData.headline}
          </h1>
          <p className="text-[17px] leading-[1.6] m-0 max-w-[430px] text-[rgba(255,255,255,0.92)]">
            {signInData.description}
          </p>
        </div>

        <div className="relative text-[14px] text-[rgba(255,255,255,0.9)]">
          {signInData.location}
        </div>
      </section>

      <section className="flex items-center justify-center p-10">
        <div className="w-full max-w-[392px]">
          <h2 className="font-display font-semibold text-[30px] m-0 mb-[6px] text-[#3F362E]">
            {signInData.title}
          </h2>
          <p className="m-0 mb-[28px] text-[#94887B] text-[15px]">
            {signInData.subtitle}
          </p>

          <div className={labelClass}>{signInData.emailLabel}</div>
          <input
            type="email"
            defaultValue={signInData.email}
            className={`${inputClass} mb-[18px]`}
          />

          <div className={labelClass}>{signInData.passwordLabel}</div>
          <input
            type="password"
            placeholder={signInData.passwordPlaceholder}
            className={`${inputClass} mb-[10px]`}
          />

          <div className="text-right mb-[20px]">
            <span className="text-[#C5503A] text-[13.5px] font-bold">
              {signInData.forgotLabel}
            </span>
          </div>

          <AuthSubmitButton href="/">{signInData.submit}</AuthSubmitButton>

          <p className="text-center m-0 mt-[24px] text-[#94887B] text-[14.5px]">
            {signInData.switchLabel}{" "}
            <Link
              href={signInData.switchHref}
              className="text-[#C5503A] font-extrabold"
            >
              {signInData.switchText}
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
