import type { Route } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

export default function AuthSubmitButton<T extends string>({
  href,
  children,
}: {
  href: Route<T> | URL;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      className="block w-full text-center py-[15px] rounded-[15px] bg-[linear-gradient(180deg,#F4977E,#EE8164)] text-white font-extrabold text-[16px] shadow-[0_10px_22px_-8px_rgba(238,129,100,0.7)]"
    >
      {children}
    </Link>
  );
}
