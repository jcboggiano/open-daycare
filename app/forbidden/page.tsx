import AuthBrand from "@/components/AuthBrand";

export default function ForbiddenPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-[#FBF4EC] p-10">
      <div className="w-full max-w-[440px]">
        <div className="mb-[22px]">
          <AuthBrand variant="onLight" showWordmark={false} />
        </div>

        <h1 className="font-display font-semibold text-[32px] leading-[1.15] m-0 mb-[8px] text-[#3F362E]">
          Access denied
        </h1>
        <p className="m-0 mb-[26px] text-[#94887B] text-[15.5px] leading-[1.55]">
          Your account does not have access to this area. Sign in with a staff
          account to continue.
        </p>

        <form action="/auth/signout" method="post">
          <button
            type="submit"
            className="block w-full text-center py-[15px] rounded-[15px] bg-[linear-gradient(180deg,#F4977E,#EE8164)] text-white font-extrabold text-[16px] shadow-[0_10px_22px_-8px_rgba(238,129,100,0.7)] cursor-pointer"
          >
            Back to sign in
          </button>
        </form>
      </div>
    </main>
  );
}
