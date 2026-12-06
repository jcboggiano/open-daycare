"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signIn, type SignInState } from "@/app/sign-in/actions";
import { signInData } from "@/lib/auth-data";

const initialState: SignInState = { error: null };

export default function SignInForm() {
  const [state, formAction, pending] = useActionState(signIn, initialState);
  const inputClass =
    "w-full px-4 py-[14px] rounded-[14px] border-[1.5px] border-[#EADFD0] bg-white text-[15px] text-[#3F362E] placeholder:text-[#B6A99B] focus:outline-none";
  const labelClass =
    "text-[12px] font-bold tracking-[0.7px] text-[#94887B] mb-[8px]";

  return (
    <form action={formAction}>
      <div className={labelClass}>{signInData.emailLabel}</div>
      <input
        type="email"
        name="email"
        autoComplete="email"
        className={`${inputClass} mb-[18px]`}
      />

      <div className={labelClass}>{signInData.passwordLabel}</div>
      <input
        type="password"
        name="password"
        autoComplete="current-password"
        placeholder={signInData.passwordPlaceholder}
        className={`${inputClass} mb-[10px]`}
      />

      <div className="text-right mb-[20px]">
        <span className="text-[#C5503A] text-[13.5px] font-bold">
          {signInData.forgotLabel}
        </span>
      </div>

      {state.error ? (
        <p role="alert" className="mb-[16px] text-[14px] text-[#D9583C]">
          {state.error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="block w-full text-center py-[15px] rounded-[15px] bg-[linear-gradient(180deg,#F4977E,#EE8164)] text-white font-extrabold text-[16px] shadow-[0_10px_22px_-8px_rgba(238,129,100,0.7)] disabled:opacity-70"
      >
        {signInData.submit}
      </button>

      <p className="text-center m-0 mt-[24px] text-[#94887B] text-[14.5px]">
        {signInData.switchLabel}{" "}
        <Link
          href={signInData.switchHref}
          className="text-[#C5503A] font-extrabold"
        >
          {signInData.switchText}
        </Link>
      </p>
    </form>
  );
}
